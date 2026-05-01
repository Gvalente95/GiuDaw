import { Dispatch, SetStateAction } from "react";

export function setIfDefined<T>(value: T | undefined, setter: Dispatch<SetStateAction<T>>) {
  if (value !== undefined) setter(value);
}
