import  { z } from "zod";

export const textSchema = z.object({
    text: z
    .string({ required_error : "Only Text can Saved!"})
    .trim()
    .min(2, "minimum 2 letter are allowed!")
    .max(8, "maximum 8 letter are allowed!")
});