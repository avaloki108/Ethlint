/**
 * @fileoverview Suggest replacing deprecated suicide for selfdestruct; warn about selfdestruct deprecation (EIP-6049)
 * @author Federico Bond <federicobond@gmail.com>
 */

"use strict";


function isSuicide(node) {
    return node.type === "Identifier" && node.name === "suicide";
}

function isSelfdestruct(node) {
    return node.type === "Identifier" && node.name === "selfdestruct";
}

module.exports = {

    meta: {

        docs: {
            recommended: true,
            type: "warning",
            description: "Suggest replacing deprecated 'suicide' with 'selfdestruct'; warn about 'selfdestruct' deprecation (EIP-6049, Solidity 0.8.18+)"
        },

        schema: [],

        fixable: "code"

    },

    create: function(context) {
        function inspectCallExpression(emittedObject) {
            if (!emittedObject.exit) {
                return;
            }

            let callee = emittedObject.node.callee;

            if (isSuicide(callee)) {

                context.report({
                    node: emittedObject.node,
                    fix: function(fixer) {
                        return [fixer.replaceTextRange([callee.start, callee.end], "selfdestruct")];
                    },
                    message: "'suicide' is deprecated. Use 'selfdestruct' instead."
                });

            } else if (isSelfdestruct(callee)) {

                context.report({
                    node: emittedObject.node,
                    message: "'selfdestruct' is deprecated as of Solidity 0.8.18 (EIP-6049) and will be removed in a future version. Avoid using it in new code."
                });

            }
        }

        return {
            CallExpression: inspectCallExpression
        };
    }

};