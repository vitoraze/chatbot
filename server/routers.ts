import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import {
  createAssessmentSession,
  getAssessmentSession,
  getLatestAssessmentSession,
  updateAssessmentSession,
  addConversationMessage,
  getSessionMessages,
  getUser,
  saveAssessmentLead,
} from "./db";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  assessment: router({
    startSession: protectedProcedure
      .input(z.object({ language: z.enum(["en", "de"]).default("en") }))
      .mutation(async ({ ctx, input }) => {
        const user = ctx.user;
        if (!user) throw new Error("User not authenticated");

        const dbUser = await getUser(user.openId);
        if (!dbUser) throw new Error("User not found in database");

        const result = await createAssessmentSession(dbUser.id, input.language);
        const sessionId = (result as any).insertId || (result as any)[0]?.id;
        return {
          sessionId,
          language: input.language,
        };
      }),

    getOrCreateSession: protectedProcedure
      .input(z.object({ language: z.enum(["en", "de"]).default("en"), forceNew: z.boolean().default(false) }))
      .query(async ({ ctx, input }) => {
        const user = ctx.user;
        if (!user) throw new Error("User not authenticated");

        const dbUser = await getUser(user.openId);
        if (!dbUser) throw new Error("User not found in database");

        let session = null;
        
        if (input.forceNew) {
          const result = await createAssessmentSession(dbUser.id, input.language);
          const sessionId = (result as any).insertId || (result as any)[0]?.id;
          session = await getAssessmentSession(sessionId);
        } else {
          session = await getLatestAssessmentSession(dbUser.id);
          if (!session || session.status === "completed") {
            const result = await createAssessmentSession(dbUser.id, input.language);
            const sessionId = (result as any).insertId || (result as any)[0]?.id;
            session = await getAssessmentSession(sessionId);
          }
        }

        return {
          sessionId: session?.id,
          language: session?.language || input.language,
          status: session?.status,
        };
      }),

    sendMessage: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          userMessage: z.string(),
          language: z.enum(["en", "de"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { sessionId, userMessage, language } = input;

        const session = await getAssessmentSession(sessionId);
        if (!session) throw new Error("Session not found");

        const messages = await getSessionMessages(sessionId);

        const systemPrompt =
          language === "de"
            ? "Du bist ein freundlicher Uni-Beratungs-Chatbot. Sprich kurz und direkt - keine langen Texte! Stelle Fragen zu: 1) Was interessiert dich (Theorie oder Praxis)? 2) Welche Fachrichtung (Ingenieurwissenschaften, Wirtschaft, Naturwissenschaften, Informatik, Architektur)? 3) Was willst du spaeter machen? 4) Wie lernst du am liebsten (Vorlesungen, Labore, Projekte)? 5) Ist dir Geld wichtig (Kaiserslautern ist sehr guenstig!)? Sag kurz deine Gedanken zu jeder Antwort. Nach 5-7 Fragen: Gib Empfehlung mit Uni/HAW, konkreten RPTU Studiengaengen (z.B. Betriebswirtschaftslehre, Maschinenbau, Informatik, Wirtschaftsingenieurwesen) und kurzer Erklaerung."
            : "You're a friendly uni advisor chatbot. Keep it short and real - no essays! Ask about: 1) What interests you (Theory or Hands-on)? 2) Which field (Engineering, Business, Natural Sciences, IT, Architecture)? 3) What's your dream job? 4) How do you learn best (Lectures, Labs, Projects)? 5) Money matters (Kaiserslautern is super cheap!)? Give quick thoughts on each answer. After 5-7 questions: Give recommendation with Uni/HAW, concrete RPTU programs (e.g. Business Administration, Mechanical Engineering, Computer Science, Industrial Engineering) and short reason.";

        const conversationForLLM = messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          }));

        conversationForLLM.push({
          role: "user",
          content: userMessage,
        });

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            ...conversationForLLM,
          ],
        });

        const assistantMessage =
          (typeof response.choices[0]?.message?.content === 'string'
            ? response.choices[0]?.message?.content
            : JSON.stringify(response.choices[0]?.message?.content)) || "Sorry, I couldn't generate a response.";

        const messageIndex = messages.length;
        await addConversationMessage(sessionId, "user", userMessage, messageIndex);
        await addConversationMessage(sessionId, "assistant", assistantMessage, messageIndex + 1);

        const totalExchanges = Math.floor((messages.length + 2) / 2);
        let recommendation = null;

        if (totalExchanges >= 6) {
          const recommendationPrompt =
            language === "de"
              ? "Basierend auf der Konversation: Gib Empfehlung im JSON-Format: {recommendedType: uni oder haw oder undecided, recommendedUniversities: [RPTU mit konkreten Studiengaengen wie 'Betriebswirtschaftslehre', 'Maschinenbau', 'Informatik', 'Wirtschaftsingenieurwesen', 'Bauingenieurwesen', 'Chemie', etc.], explanation: kurze Erklaerung}. WICHTIG: RPTU immer als erste Option mit konkreten Studiengaengen."
              : "Based on the conversation: Give recommendation in JSON format: {recommendedType: uni or haw or undecided, recommendedUniversities: [RPTU with concrete programs like 'Business Administration', 'Mechanical Engineering', 'Computer Science', 'Industrial Engineering', 'Civil Engineering', 'Chemistry', etc.], explanation: short explanation}. IMPORTANT: RPTU always first with concrete programs.";

          try {
            const recResponse = await invokeLLM({
              messages: [
                { role: "system", content: systemPrompt },
                ...conversationForLLM,
                {
                  role: "user",
                  content: recommendationPrompt,
                },
              ],
              response_format: {
                type: "json_schema",
                json_schema: {
                  name: "university_recommendation",
                  strict: true,
                  schema: {
                    type: "object",
                    properties: {
                      recommendedType: {
                        type: "string",
                        enum: ["uni", "haw", "undecided"],
                      },
                      recommendedUniversities: {
                        type: "array",
                        items: { type: "string" },
                      },
                      explanation: { type: "string" },
                    },
                    required: ["recommendedType", "recommendedUniversities", "explanation"],
                    additionalProperties: false,
                  },
                },
              },
            });

            const recContent = recResponse.choices[0]?.message?.content;
            if (recContent) {
              const contentStr = typeof recContent === 'string' ? recContent : JSON.stringify(recContent);
              const parsed = JSON.parse(contentStr);
              recommendation = parsed;

              await updateAssessmentSession(sessionId, {
                status: "completed",
                recommendedType: parsed.recommendedType,
                recommendedUniversities: parsed.recommendedUniversities,
                explanation: parsed.explanation,
              });
            }
          } catch (error) {
            console.error("Error generating recommendation:", error);
          }
        }

        return {
          assistantMessage,
          recommendation,
        };
      }),

    getSession: publicProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const session = await getAssessmentSession(input.sessionId);
        if (!session) throw new Error("Session not found");

        const messages = await getSessionMessages(input.sessionId);

        return {
          id: session.id,
          language: session.language,
          status: session.status,
          messages,
          recommendation: session.status === "completed" ? {
            recommendedType: session.recommendedType,
            recommendedUniversities: session.recommendedUniversities,
            explanation: session.explanation,
          } : null,
        };
      }),

    getConversation: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        const messages = await getSessionMessages(input.sessionId);
        return messages;
      }),

    saveLead: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        name: z.string().min(1),
        email: z.string().email(),
        language: z.enum(["en", "de"]),
        recommendedType: z.enum(["uni", "haw", "undecided"]).optional(),
        recommendedUniversities: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          await saveAssessmentLead({
            sessionId: input.sessionId,
            name: input.name,
            email: input.email,
            language: input.language,
            recommendedType: input.recommendedType,
            recommendedUniversities: input.recommendedUniversities,
          });
          return { success: true };
        } catch (error) {
          console.error("Error saving lead:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;

