import { z } from "zod"

//

export const credentialsSchema = z.object({
    email: z
        .string()
        .trim()
        .email()
        .max(254)
        .transform((value) => value.toLowerCase()),
    password: z
        .string()
        .min(8)
        .max(72)
        .refine((value) => new TextEncoder().encode(value).length <= 72)
})

export const uploadSchema = z.object({
    filename: z
        .string()
        .trim()
        .max(255)
        .regex(/\.(fbx|glb)$/i)
})

export const generationSchema = z.object({
    prompt: z.string().trim().min(1).max(1000),
    characterId: z.string().min(1),
    loop: z.boolean().default(false),
    inPlace: z.boolean().default(true),
    style: z.enum(["auto", "mocap", "keyframed"]).default("auto"),
    fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).default(30)
})
