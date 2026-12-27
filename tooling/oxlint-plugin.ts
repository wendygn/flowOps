const noNestedTernary = {
  meta: {
    type: "suggestion",
    messages: {
      noNestedTernary: "Do not nest ternary expressions; use if/else or a helper.",
    },
  },
  create(context) {
    return {
      ConditionalExpression(node) {
        const branches = [node.test, node.consequent, node.alternate];
        const nested = branches.some((branch) => branch && branch.type === "ConditionalExpression");

        if (nested) {
          context.report({ node, messageId: "noNestedTernary" });
        }
      },
    };
  },
};

function checkSpread(context, node) {
  const argument = node.argument;
  const conditional =
    argument &&
    (argument.type === "ConditionalExpression" || argument.type === "LogicalExpression");

  if (conditional) {
    context.report({ node, messageId: "noConditionalSpread" });
  }
}

const noConditionalSpread = {
  meta: {
    type: "suggestion",
    messages: {
      noConditionalSpread:
        "Do not spread a conditional or logical expression; branch explicitly instead.",
    },
  },
  create(context) {
    return {
      SpreadElement(node) {
        checkSpread(context, node);
      },
      JSXSpreadAttribute(node) {
        checkSpread(context, node);
      },
    };
  },
};

const blankLineAroundIf = {
  meta: {
    type: "layout",
    fixable: "whitespace",
    messages: {
      missingBefore: "Expected a blank line before this if statement.",
      missingAfter: "Expected a blank line after this if statement.",
    },
  },
  create(context) {
    const text = context.sourceCode.text;

    function hasBlankLine(start, end) {
      return /\n[ \t]*\n/.test(text.slice(start, end));
    }

    function lineStart(offset) {
      return text.lastIndexOf("\n", offset - 1) + 1;
    }

    function siblingsOf(node) {
      const parent = node.parent;

      if (!parent) return null;

      if (parent.type === "Program" || parent.type === "BlockStatement") {
        return parent.body;
      }

      if (parent.type === "SwitchCase") return parent.consequent;

      return null;
    }

    return {
      IfStatement(node) {
        const parent = node.parent;

        // Else-if chains are one statement; handle spacing at the outer if.
        if (parent && parent.type === "IfStatement" && parent.alternate === node) {
          return;
        }

        const siblings = siblingsOf(node);

        if (!siblings) return;

        const index = siblings.indexOf(node);

        if (index === -1) return;

        const previous = siblings[index - 1];

        if (previous && !hasBlankLine(previous.range[1], node.range[0])) {
          context.report({
            node,
            messageId: "missingBefore",
            fix(fixer) {
              const start = node.range[0];
              const startOfLine = lineStart(start);

              if (startOfLine <= previous.range[1]) {
                return fixer.insertTextBeforeRange([start, start], "\n\n");
              }

              return fixer.insertTextBeforeRange([startOfLine, startOfLine], "\n");
            },
          });
        }

        const next = siblings[index + 1];

        if (next && next.type !== "IfStatement" && !hasBlankLine(node.range[1], next.range[0])) {
          context.report({
            node,
            messageId: "missingAfter",
            fix(fixer) {
              const nextStart = next.range[0];
              const between = text.slice(node.range[1], nextStart);

              if (!between.includes("\n")) {
                return fixer.insertTextBeforeRange([nextStart, nextStart], "\n\n");
              }

              const nextLineStart = lineStart(nextStart);
              return fixer.insertTextBeforeRange([nextLineStart, nextLineStart], "\n");
            },
          });
        }
      },
    };
  },
};

export default {
  meta: { name: "flowops" },
  rules: {
    "no-nested-ternary": noNestedTernary,
    "no-conditional-spread": noConditionalSpread,
    "blank-line-around-if": blankLineAroundIf,
  },
};
