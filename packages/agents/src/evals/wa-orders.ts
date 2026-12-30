import type { CompletionModel } from "@anvia/core";
import type { EvalCase, EvalMetricArgs } from "@anvia/core/evals";
import { waOrderExtractionSchema } from "../orders/schema.js";
import type { WaOrderExtraction, WaOrderItem } from "../orders/types.js";
import {
  containsAll,
  createJudgeMetrics,
  defineEvalCases,
  exactMatch,
  maxDurationMs,
  maxTokens,
  maxTurns,
  notBlank,
  predicate,
  requiredFields,
  schemaMatch,
} from "./index.js";
import type {
  WaOrderEvalExpected,
  WaOrderEvalInput,
  WaOrderEvalOutput,
  WaOrderFieldCheck,
} from "./types.js";

const waOrderCases: readonly EvalCase<WaOrderEvalInput, WaOrderEvalExpected>[] = [
  {
    id: "wa-v01",
    input: `WA-V01

[Customer 07:45]
Bintang Motor
kampas rem depan beat fi 3 set
kampas rem belakang beat fi 3 set
vbelt beat fi 5 pcs
roller cvt beat fi 10 gr 4 set
busi ngk beat fi 1 dus isi 10
oli mesin ahm 0.8l 2 dus
filter udara beat fi 10 pcs
besok jam 10 pagi`,
    expected: {
      bkl: "Bintang Motor",
      itemCount: 7,
      urgen: true,
      requiredTerms: [
        "bintang motor",
        "kampas rem depan",
        "kampas rem belakang",
        "vbelt",
        "roller cvt",
        "busi",
        "oli mesin",
        "filter udara",
        "beat fi",
        "ngk",
        "ahm",
      ],
      sequence: [
        "kampas rem depan",
        "kampas rem belakang",
        "vbelt",
        "roller cvt",
        "busi",
        "oli mesin",
        "filter udara",
      ],
      fieldChecks: [
        { term: "kampas rem depan", quantity: 3, satuan: "set", motor: "beat fi" },
        { term: "kampas rem belakang", quantity: 3, satuan: "set", motor: "beat fi" },
        { term: "vbelt", quantity: 5, satuan: "pcs", motor: "beat fi" },
        { term: "roller cvt", quantity: 4, satuan: "set", motor: "beat fi" },
        { term: "busi", quantity: 1, satuan: "dus", merek: "ngk", motor: "beat fi" },
        { term: "oli mesin", quantity: 2, satuan: "dus", merek: "ahm" },
        { term: "filter udara", quantity: 10, satuan: "pcs", motor: "beat fi" },
      ],
    },
  },
  {
    id: "wa-v02",
    input: `WA-V02

[Customer 07:52]
Selamat pagi kak, mau order untuk Toko Pelita Motor ya

[Customer 07:53]
1. ban luar federal 90/80-14 4 pcs
2. ban dalam 80/90-14 4 pcs
3. roller cvt nmax 10,5 gram 3 set
4. vbelt nmax original 3 pcs
5. kampas ganda nmax 2 set

[Customer 07:54]
Ditunggu besok siang jam 1 kak, makasih`,
    expected: {
      bkl: "Toko Pelita Motor",
      itemCount: 5,
      urgen: false,
      requiredTerms: [
        "pelita motor",
        "ban luar",
        "ban dalam",
        "roller cvt",
        "vbelt",
        "kampas ganda",
        "nmax",
        "federal",
      ],
      sequence: ["ban luar", "ban dalam", "roller cvt", "vbelt", "kampas ganda"],
      fieldChecks: [
        { term: "ban luar", quantity: 4, satuan: "pcs", merek: "federal" },
        { term: "ban dalam", quantity: 4, satuan: "pcs" },
        { term: "roller cvt", quantity: 3, satuan: "set", motor: "nmax" },
        { term: "vbelt", quantity: 3, satuan: "pcs", motor: "nmax" },
        { term: "kampas ganda", quantity: 2, satuan: "set", motor: "nmax" },
      ],
    },
  },
  {
    id: "wa-v03",
    input: `WA-V03

[Customer 08:03]
Pagi, order buat Bengkel Maju Jaya

[Customer 08:04]
rantai gir set supra x 125 2 set
kampas kopling supra x 125 10 pcs
piston kit supra x 125 0.25 1 set

[Customer 08:06]
eh piston kit nya jadi 2 set ya

[Customer 08:07]
tambah kabel gas supra x 125 5 pcs
busi denso supra x 125 1 dus

[Customer 08:08]
diperlukan besok jam 2 siang`,
    expected: {
      bkl: "Bengkel Maju Jaya",
      itemCount: 5,
      urgen: false,
      requiredTerms: [
        "maju jaya",
        "rantai gir",
        "kampas kopling",
        "piston kit",
        "kabel gas",
        "busi",
        "supra x 125",
        "denso",
      ],
      sequence: ["rantai gir", "kampas kopling", "piston kit", "kabel gas", "busi"],
      fieldChecks: [
        { term: "rantai gir", quantity: 2, satuan: "set", motor: "supra x 125" },
        { term: "kampas kopling", quantity: 10, satuan: "pcs", motor: "supra x 125" },
        { term: "piston kit", quantity: 2, satuan: "set", motor: "supra x 125" },
        { term: "kabel gas", quantity: 5, satuan: "pcs", motor: "supra x 125" },
        { term: "busi", quantity: 1, satuan: "dus", merek: "denso", motor: "supra x 125" },
      ],
    },
  },
  {
    id: "wa-v04",
    input: `WA-V04

[Customer 08:15]
Kak order Kios Mas Joko ya: kiprok beat fi 5 pcs, koil beat fi 3 pcs, spul beat fi 2 pcs, aki gs astra beat fi 2 pcs, bohlam led h4 12 pcs. Diambil lusa jam 11 pagi.`,
    expected: {
      bkl: "Kios Mas Joko",
      itemCount: 5,
      urgen: false,
      requiredTerms: ["mas joko", "kiprok", "koil", "spul", "aki", "gs astra", "bohlam", "beat fi"],
      sequence: ["kiprok", "koil", "spul", "aki", "bohlam"],
      fieldChecks: [
        { term: "kiprok", quantity: 5, satuan: "pcs", motor: "beat fi" },
        { term: "koil", quantity: 3, satuan: "pcs", motor: "beat fi" },
        { term: "spul", quantity: 2, satuan: "pcs", motor: "beat fi" },
        { term: "aki", quantity: 2, satuan: "pcs", merek: "gs astra", motor: "beat fi" },
        { term: "bohlam", quantity: 12, satuan: "pcs" },
      ],
    },
  },
  {
    id: "wa-v05",
    input: `WA-V05

[Customer 08:22]
Toko Mekar Jaya
cakram rem depan vario 150 3 pcs
kampas rem depan vario 150 6 set
master rem belakang vario 150 2 pcs

[Customer 08:23]
btw kak kalau shock belakang yss vario 150 berapa ya?

[Customer 08:24]
ditunggu besok jam 10`,
    expected: {
      bkl: "Toko Mekar Jaya",
      itemCount: 3,
      urgen: true,
      requiredTerms: [
        "mekar jaya",
        "cakram rem depan",
        "kampas rem depan",
        "master rem belakang",
        "vario 150",
      ],
      sequence: ["cakram rem depan", "kampas rem depan", "master rem belakang"],
      fieldChecks: [
        { term: "cakram rem depan", quantity: 3, satuan: "pcs", motor: "vario 150" },
        { term: "kampas rem depan", quantity: 6, satuan: "set", motor: "vario 150" },
        { term: "master rem belakang", quantity: 2, satuan: "pcs", motor: "vario 150" },
      ],
      forbiddenTerms: ["shock", "yss", "berapa"],
    },
  },
  {
    id: "wa-at-06",
    input: `WA-AT-06

[Customer 08:50]
Toko Anugrah Motor
@2 blok Mega Pro New
@1 blok Supra X 125
@3 set roller Mio M3 10 gr
kampas rem depan Beat FI 4 set
besok jam 11`,
    expected: {
      bkl: "Toko Anugrah Motor",
      itemCount: 4,
      urgen: true,
      requiredTerms: [
        "toko anugrah motor",
        "blok",
        "mega pro new",
        "supra x 125",
        "roller",
        "mio m3",
        "kampas rem depan",
        "beat fi",
        "semua",
      ],
      sequence: ["mega pro new", "supra x 125", "roller", "kampas rem depan"],
      fieldChecks: [
        { term: "blok", quantity: 2, satuan: "pcs", merek: "semua", motor: "mega pro new" },
        { term: "blok", quantity: 1, satuan: "pcs", merek: "semua", motor: "supra x 125" },
        { term: "roller", quantity: 3, satuan: "set", merek: "semua", motor: "mio m3" },
        {
          term: "kampas rem depan",
          quantity: 4,
          satuan: "set",
          merek: null,
          motor: "beat fi",
        },
      ],
      forbiddenTerms: ["@"],
    },
  },
  {
    id: "wa-at-07",
    input: `WA-AT-07

[Customer 08:58]
UD Makmur Sentosa
@2 blok Mega Pro New
@4 set kampas rem depan Beat FI
kampas rem belakang Beat FI 4 set honda genuine
busi NGK Beat FI 1 dus
besok jam 2 siang`,
    expected: {
      bkl: "UD Makmur Sentosa",
      itemCount: 4,
      urgen: false,
      requiredTerms: [
        "ud makmur sentosa",
        "blok",
        "mega pro new",
        "kampas rem depan",
        "kampas rem belakang",
        "honda genuine",
        "busi",
        "ngk",
        "beat fi",
        "semua",
      ],
      sequence: ["mega pro new", "kampas rem depan", "kampas rem belakang", "busi"],
      fieldChecks: [
        { term: "blok", quantity: 2, satuan: "pcs", merek: "semua", motor: "mega pro new" },
        {
          term: "kampas rem depan",
          quantity: 4,
          satuan: "set",
          merek: "semua",
          motor: "beat fi",
        },
        {
          term: "kampas rem belakang",
          quantity: 4,
          satuan: "set",
          merek: "honda genuine",
          motor: "beat fi",
        },
        { term: "busi", quantity: 1, satuan: "dus", merek: "ngk", motor: "beat fi" },
      ],
      forbiddenTerms: ["@"],
    },
  },
  {
    id: "wa-at-08",
    input: `WA-AT-08

[Customer 09:06]
pagi, Toko Sinar Baru order:
@2 blok Mega Pro New
@2 set shock belakang Beat FI
kampas rem belakang Beat FI 6 set

[Customer 09:07]
yang pakai @ semua merek ya

[Customer 09:08]
besok jam 10`,
    expected: {
      bkl: "Toko Sinar Baru",
      itemCount: 3,
      urgen: true,
      requiredTerms: [
        "toko sinar baru",
        "blok",
        "mega pro new",
        "shock belakang",
        "kampas rem belakang",
        "beat fi",
        "semua",
      ],
      sequence: ["mega pro new", "shock belakang", "kampas rem belakang"],
      fieldChecks: [
        { term: "blok", quantity: 2, satuan: "pcs", merek: "semua", motor: "mega pro new" },
        { term: "shock belakang", quantity: 2, satuan: "set", merek: "semua", motor: "beat fi" },
        {
          term: "kampas rem belakang",
          quantity: 6,
          satuan: "set",
          merek: null,
          motor: "beat fi",
        },
      ],
      forbiddenTerms: ["@", "yang pakai"],
    },
  },
  {
    id: "wa-at-09",
    input: `WA-AT-09

[Customer 09:15]
Toko Sinar Jaya
@6 ban luar Beat FI 90/80-14
@6 ban dalam Beat FI 80/90-14
@2 dus oli gardan Beat FI 120ml
@10 filter udara Beat FI
@10 busi Beat FI
besok jam 9 pagi`,
    expected: {
      bkl: "Toko Sinar Jaya",
      itemCount: 5,
      urgen: true,
      requiredTerms: [
        "toko sinar jaya",
        "ban luar",
        "ban dalam",
        "oli gardan",
        "filter udara",
        "busi",
        "beat fi",
        "semua",
      ],
      sequence: ["ban luar", "ban dalam", "oli gardan", "filter udara", "busi"],
      fieldChecks: [
        { term: "ban luar", quantity: 6, satuan: "pcs", merek: "semua", motor: "beat fi" },
        { term: "ban dalam", quantity: 6, satuan: "pcs", merek: "semua", motor: "beat fi" },
        { term: "oli gardan", quantity: 2, satuan: "dus", merek: "semua", motor: "beat fi" },
        {
          term: "filter udara",
          quantity: 10,
          satuan: "pcs",
          merek: "semua",
          motor: "beat fi",
        },
        { term: "busi", quantity: 10, satuan: "pcs", merek: "semua", motor: "beat fi" },
      ],
      forbiddenTerms: ["@"],
    },
  },
  {
    id: "wa-at-10",
    input: `WA-AT-10

[Customer 09:22]
Bengkel Maju Jaya
@10 set kampas rem depan NMAX
@10 set kampas rem belakang NMAX
shock belakang YSS NMAX 2 set
@20 bearing roda depan NMAX`,
    expected: {
      bkl: "Bengkel Maju Jaya",
      itemCount: 4,
      urgen: false,
      requiredTerms: [
        "bengkel maju jaya",
        "kampas rem depan",
        "kampas rem belakang",
        "shock belakang",
        "yss",
        "bearing roda depan",
        "nmax",
        "semua",
      ],
      sequence: ["kampas rem depan", "kampas rem belakang", "shock belakang", "bearing roda depan"],
      fieldChecks: [
        {
          term: "kampas rem depan",
          quantity: 10,
          satuan: "set",
          merek: "semua",
          motor: "nmax",
        },
        {
          term: "kampas rem belakang",
          quantity: 10,
          satuan: "set",
          merek: "semua",
          motor: "nmax",
        },
        { term: "shock belakang", quantity: 2, satuan: "set", merek: "yss", motor: "nmax" },
        {
          term: "bearing roda depan",
          quantity: 20,
          satuan: "pcs",
          merek: "semua",
          motor: "nmax",
        },
      ],
      forbiddenTerms: ["@"],
    },
  },
  {
    id: "wa-at-11",
    input: `WA-AT-11

[Customer 09:30]
Toko Sumber Rejeki
@5 dus oli gardan Beat FI 120ml
@2 dus busi Beat FI
kampas rem depan Beat FI 4 set
oli mesin AHM 0.8l 2 dus
besok jam 8 pagi`,
    expected: {
      bkl: "Toko Sumber Rejeki",
      itemCount: 4,
      urgen: true,
      requiredTerms: [
        "toko sumber rejeki",
        "oli gardan",
        "busi",
        "kampas rem depan",
        "oli mesin",
        "ahm",
        "beat fi",
        "semua",
        "dus",
      ],
      sequence: ["oli gardan", "busi", "kampas rem depan", "oli mesin"],
      fieldChecks: [
        { term: "oli gardan", quantity: 5, satuan: "dus", merek: "semua", motor: "beat fi" },
        { term: "busi", quantity: 2, satuan: "dus", merek: "semua", motor: "beat fi" },
        {
          term: "kampas rem depan",
          quantity: 4,
          satuan: "set",
          merek: null,
          motor: "beat fi",
        },
        { term: "oli mesin", quantity: 2, satuan: "dus", merek: "ahm" },
      ],
      forbiddenTerms: ["@"],
    },
  },
];

export const waOrderEvalCases = defineEvalCases(waOrderCases);

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function readExtraction(output: WaOrderEvalOutput): WaOrderExtraction {
  return output.output;
}

function readExpected(args: { case: { expected?: WaOrderEvalExpected } }): WaOrderEvalExpected {
  const expected = args.case.expected;

  if (!expected) {
    throw new Error("WA order eval case is missing expected data.");
  }

  return expected;
}

function itemText(item: WaOrderItem): string {
  return normalize([item.namaItem, item.merekItem ?? "", item.namaMotor ?? ""].join(" "));
}

function findNextItemIndex(items: readonly WaOrderItem[], term: string, from: number): number {
  const needle = normalize(term);

  for (let index = from; index < items.length; index += 1) {
    if (itemText(items[index]).includes(needle)) {
      return index;
    }
  }

  return -1;
}

function checkFieldValues(
  items: readonly WaOrderItem[],
  checks: readonly WaOrderFieldCheck[],
): string[] {
  const problems: string[] = [];

  for (const check of checks) {
    const needle = normalize(check.term);
    const termMatches = items.filter((item) => normalize(item.namaItem).includes(needle));

    if (termMatches.length === 0) {
      problems.push(`item "${check.term}" tidak ditemukan`);
      continue;
    }

    const expectedMotor = check.motor;
    const matches =
      expectedMotor === undefined
        ? termMatches
        : termMatches.filter((item) =>
            normalize(item.namaMotor ?? "").includes(normalize(expectedMotor)),
          );

    if (matches.length > 1) {
      problems.push(`item "${check.term}" duplikat (${matches.length})`);
      continue;
    }

    if (matches.length === 0 && termMatches.length > 1) {
      problems.push(
        `item "${check.term}" dengan motor "${expectedMotor ?? "apa pun"}" tidak ditemukan`,
      );
      continue;
    }

    const item = matches[0] ?? termMatches[0];

    if (item === undefined) {
      problems.push(`item "${check.term}" tidak ditemukan`);
      continue;
    }

    if (check.quantity !== undefined && item.quantity !== check.quantity) {
      problems.push(`${check.term} qty=${item.quantity}, harus ${check.quantity}`);
    }

    if (check.satuan !== undefined && item.satuan !== check.satuan) {
      problems.push(`${check.term} satuan=${item.satuan}, harus ${check.satuan}`);
    }

    if (check.merek !== undefined) {
      const actualMerek = item.merekItem;

      if (check.merek === null) {
        if (actualMerek !== null) {
          problems.push(`${check.term} merek=${actualMerek}, harus null`);
        }
      } else if (normalize(actualMerek ?? "") !== normalize(check.merek)) {
        problems.push(`${check.term} merek=${actualMerek ?? "null"}, harus ${check.merek}`);
      }
    }

    if (
      check.motor !== undefined &&
      !normalize(item.namaMotor ?? "").includes(normalize(check.motor))
    ) {
      problems.push(`${check.term} motor=${item.namaMotor ?? "null"}, harus ${check.motor}`);
    }
  }

  return problems;
}

export function createWaOrderEvalMetrics(options: { judgeModel?: CompletionModel } = {}) {
  const deterministicMetrics = [
    schemaMatch<WaOrderEvalInput, WaOrderEvalOutput, WaOrderExtraction, WaOrderEvalExpected>(
      waOrderExtractionSchema,
      {
        name: "output_schema",
        actual: ({ output }) => readExtraction(output),
      },
    ),
    requiredFields<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>({
      name: "required_fields",
      actual: ({ output }) => readExtraction(output),
      expected: ["bkl", "items"],
    }),
    notBlank<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>({
      name: "not_blank",
      actual: ({ output }) => JSON.stringify(readExtraction(output)),
    }),
    containsAll<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>({
      name: "expected_terms",
      caseSensitive: false,
      actual: ({ output }) => JSON.stringify(readExtraction(output)),
      expected: (args: EvalMetricArgs<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>) =>
        readExpected(args).requiredTerms,
    }),
    exactMatch<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>({
      name: "item_count",
      actual: ({ output }) => readExtraction(output).items.length,
      expected: (args: EvalMetricArgs<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>) =>
        readExpected(args).itemCount,
    }),
    predicate<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(
      "field_shape",
      ({ output }) => {
        const { bkl, items } = readExtraction(output);
        const problems: string[] = [];

        if (!bkl.trim()) {
          problems.push("bkl kosong");
        }

        items.forEach((item, index) => {
          if (item.urutan !== index + 1) {
            problems.push(`urutan item ${index + 1} = ${item.urutan}`);
          }

          if (!item.namaItem.trim()) {
            problems.push(`namaItem item ${index + 1} kosong`);
          }

          if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
            problems.push(`quantity item ${index + 1} tidak valid: ${item.quantity}`);
          }

          if (item.satuan !== "pcs" && item.satuan !== "set" && item.satuan !== "dus") {
            problems.push(`satuan item ${index + 1} tidak valid: ${String(item.satuan)}`);
          }

          if (typeof item.urgen !== "boolean") {
            problems.push(`urgen item ${index + 1} bukan boolean`);
          }
        });

        if (problems.length > 0) {
          return { pass: false, comment: problems.join("; ") };
        }

        return { pass: true };
      },
    ),
    predicate<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(
      "order_metadata",
      ({ output, case: testCase }) => {
        const expected = readExpected({ case: testCase });
        const { bkl, items } = readExtraction(output);
        const problems: string[] = [];

        if (items.length !== expected.itemCount) {
          problems.push(`jumlah item ${items.length}, harus ${expected.itemCount}`);
        }

        if (normalize(bkl) !== normalize(expected.bkl)) {
          problems.push(`bkl "${bkl}", harus "${expected.bkl}"`);
        }

        for (const item of items) {
          if (item.urgen !== expected.urgen) {
            problems.push(`urgen item "${item.namaItem}" = ${item.urgen}, harus ${expected.urgen}`);
            break;
          }
        }

        if (problems.length > 0) {
          return { pass: false, comment: problems.join("; ") };
        }

        return { pass: true };
      },
    ),
    predicate<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(
      "sequence_order",
      ({ output, case: testCase }) => {
        const expected = readExpected({ case: testCase });
        const { items } = readExtraction(output);
        const missing: string[] = [];
        let cursor = 0;

        for (const term of expected.sequence) {
          const found = findNextItemIndex(items, term, cursor);

          if (found === -1) {
            missing.push(term);
            continue;
          }

          cursor = found + 1;
        }

        if (missing.length > 0) {
          return { pass: false, comment: `urutan salah atau hilang: ${missing.join(", ")}` };
        }

        return { pass: true };
      },
    ),
    predicate<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(
      "field_values",
      ({ output, case: testCase }) => {
        const expected = readExpected({ case: testCase });
        const problems = checkFieldValues(readExtraction(output).items, expected.fieldChecks);

        if (problems.length > 0) {
          return { pass: false, comment: problems.join("; ") };
        }

        return { pass: true };
      },
    ),
    predicate<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(
      "no_forbidden_terms",
      ({ output, case: testCase }) => {
        const expected = readExpected({ case: testCase });
        const forbidden = expected.forbiddenTerms ?? [];

        if (forbidden.length === 0) {
          return { pass: true };
        }

        const serialized = normalize(JSON.stringify(readExtraction(output)));
        const hits = forbidden.filter((term) => serialized.includes(normalize(term)));

        if (hits.length > 0) {
          return { pass: false, comment: `term terlarang muncul: ${hits.join(", ")}` };
        }

        return { pass: true };
      },
    ),
    maxTurns<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(3, {
      name: "turn_budget",
    }),
    maxTokens<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(8000, {
      name: "token_budget",
    }),
    maxDurationMs<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>(60_000, {
      name: "latency_budget",
    }),
  ];

  if (!options.judgeModel) {
    return deterministicMetrics;
  }

  const judge = createJudgeMetrics({ model: options.judgeModel, includeReason: "on-fail" });
  const judgeMetric = judge.llmScore<WaOrderEvalInput, WaOrderEvalOutput, WaOrderEvalExpected>({
    name: "extraction_quality",
    required: false,
    threshold: 0.8,
    criteria: [
      "Setiap item di output harus benar-benar disebut di chat.",
      "Semua item order di chat muncul tepat satu kali dengan quantity dan satuan yang benar.",
      "Nama bengkel, merek, dan motor sesuai chat tanpa karangan.",
      "Pertanyaan harga dan obrolan tidak boleh menjadi item order.",
    ],
  });

  return [...deterministicMetrics, judgeMetric];
}
