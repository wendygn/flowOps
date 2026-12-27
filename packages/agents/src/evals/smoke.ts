import { contains, defineEvalCases } from "@anvia/core/evals";

export const smokeEvalCases = defineEvalCases([
  {
    id: "capital",
    input: "Sebutkan ibu kota Indonesia. Jawab satu kata.",
    expected: "Jakarta",
  },
  {
    id: "sum",
    input: "Berapa hasil 17 + 25? Jawab hanya angkanya.",
    expected: "42",
  },
]);

export const smokeEvalMetrics = [
  contains({
    name: "expected-text",
    caseSensitive: false,
  }),
];
