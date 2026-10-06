import { z } from "zod";

// Technical data per kind of product, stored as JSON on each product. The data always comes
// from the manufacturer's official page or datasheet; nothing here is estimated.

export const airConditionerSpecsSchema = z.object({
  kind: z.literal("aire"),
  coolingKw: z.number().positive(),
  heatingKw: z.number().positive(),
  seer: z.number().positive(),
  scop: z.number().positive(),
  energyClassCool: z.string().min(1),
  energyClassHeat: z.string().min(1),
  /** Lowest indoor sound pressure, dB(A). */
  noiseDb: z.number().positive(),
  refrigerant: z.string().min(1),
});

export const ceilingFanSpecsSchema = z.object({
  kind: z.literal("ventilador"),
  diameterCm: z.number().positive(),
  blades: z.number().int().positive(),
  /** The blades fold away when the fan stops, so it looks like a ceiling light. */
  retractableBlades: z.boolean(),
  motor: z.enum(["DC", "AC"]),
  speeds: z.number().int().positive(),
  /** Power of the fan at its top speed, light not included. */
  maxPowerW: z.number().positive(),
  /** Air moved at the top speed. */
  maxAirflowM3Min: z.number().positive(),
  /** Sound level at the lowest and the highest speed, as the manufacturer gives it. */
  noiseDb: z.object({ min: z.number().positive(), max: z.number().positive() }),
  /** IP code as a number: 20 is indoor only, 44 resists splashing water. */
  ipRating: z.number().int().nonnegative(),
  /** Built-in light, or null for fans without one. */
  light: z
    .object({
      lumens: z.number().positive(),
      /** As the manufacturer writes it, e.g. "2700 / 4000 / 6000 K". */
      colorTemperature: z.string().min(1),
    })
    .nullable(),
  /** Can spin the other way to move warm air down in winter. */
  reversible: z.boolean(),
  /** How it's controlled, e.g. "Mando a distancia". */
  control: z.string().min(1),
});

export const productSpecsSchema = z.discriminatedUnion("kind", [airConditionerSpecsSchema, ceilingFanSpecsSchema]);

export type ProductSpecs = z.infer<typeof productSpecsSchema>;
export type AirConditionerSpecs = z.infer<typeof airConditionerSpecsSchema>;
export type CeilingFanSpecs = z.infer<typeof ceilingFanSpecsSchema>;
export type ProductKind = ProductSpecs["kind"];

/** The second digit of the IP code is the protection against water: 4 or more resists splashes. */
export function resistsSplashing(ipRating: number): boolean {
  return ipRating % 10 >= 4;
}
