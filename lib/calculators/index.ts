import type { Calculator } from "./types";
import { kling, higgsfield } from "./video";
import { subscriptions } from "./subscriptions";
import { api, gpu } from "./compute";
import { storage } from "./storage";
import { film } from "./film";

export const calculators: Calculator[] = [kling, higgsfield, api, subscriptions, gpu, film, storage];

export const findCalculator = (slug: string) => calculators.find(calc => calc.slug === slug);
