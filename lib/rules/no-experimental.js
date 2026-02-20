/**
 * @fileoverview Ensure that experimental features are not used in production
 * @author Ivan Mushketyk <ivan.mushketik@gmail.com>
 */

"use strict";

module.exports = {

    meta: {

        docs: {
            recommended: true,
            type: "warning",
            description: "Ensure that experimental features are not used in production"
        },

        schema: []
    },

    create(context) {

        function reportNode(emitted) {
            if (emitted.exit) {
                return;
            }

            const { node } = emitted;

            // ABIEncoderV2 is the default ABI encoder since Solidity 0.8.0 and is no longer experimental.
            // Suppress the warning for ABIEncoderV2 to avoid false positives in modern contracts.
            if (node.feature && node.feature.name === "ABIEncoderV2") {
                return;
            }

            return context.report({
                node,
                message: "Avoid using experimental features in production code"
            });
        }

        return {
            ExperimentalPragmaStatement: reportNode
        };
    }
};
