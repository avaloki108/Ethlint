/**
 * @fileoverview Tests for deprecated-suicide rule
 * @author Federico Bond <federicobond@gmail.com>
 */

"use strict";

let Solium = require("../../../../lib/solium");
let wrappers = require("../../../utils/wrappers"),
    toContract = wrappers.toContract, toFunction = wrappers.toFunction;

let userConfig = {
    "custom-rules-filename": null,
    "rules": {
        "deprecated-suicide": true
    }
};

describe("[RULE] deprecated-suicide", function() {

    it("should reject contracts using suicide", function(done) {
        let code = toContract("function foo () { suicide(0x0); }"),
            errors = Solium.lint(code, userConfig);

        errors.constructor.name.should.equal("Array");
        errors.length.should.equal(1);

        Solium.reset();
        done();
    });

    it("should replace suicide by selfdestruct when fix is applied", function(done) {
        let unfixedCode = toFunction("suicide(0x0);"),
            fixedCode = toFunction("selfdestruct(0x0);");

        let fixed = Solium.lintAndFix(unfixedCode, userConfig);

        fixed.should.be.type("object");
        fixed.should.have.ownProperty("fixedSourceCode");
        fixed.should.have.ownProperty("errorMessages");
        fixed.should.have.ownProperty("fixesApplied");

        fixed.fixedSourceCode.should.equal(fixedCode);
        fixed.errorMessages.should.be.Array();
        fixed.errorMessages.length.should.equal(0);
        fixed.fixesApplied.should.be.Array();
        fixed.fixesApplied.length.should.equal(1);


        unfixedCode = toFunction("suicide (0x0);");
        fixedCode = toFunction("selfdestruct (0x0);");

        fixed = Solium.lintAndFix(unfixedCode, userConfig);

        fixed.should.be.type("object");
        fixed.should.have.ownProperty("fixedSourceCode");
        fixed.should.have.ownProperty("errorMessages");
        fixed.should.have.ownProperty("fixesApplied");

        fixed.fixedSourceCode.should.equal(fixedCode);
        fixed.errorMessages.should.be.Array();
        fixed.errorMessages.length.should.equal(0);
        fixed.fixesApplied.should.be.Array();
        fixed.fixesApplied.length.should.equal(1);


        unfixedCode = toContract("function a () { suicide(0x0); }\nfunction b () { suicide(0x0); }");
        fixedCode = toContract("function a () { selfdestruct(0x0); }\nfunction b () { selfdestruct(0x0); }");

        fixed = Solium.lintAndFix(unfixedCode, userConfig);

        fixed.should.be.type("object");
        fixed.should.have.ownProperty("fixedSourceCode");
        fixed.should.have.ownProperty("errorMessages");
        fixed.should.have.ownProperty("fixesApplied");

        fixed.fixedSourceCode.should.equal(fixedCode);
        fixed.errorMessages.should.be.Array();
        fixed.errorMessages.length.should.equal(0);
        fixed.fixesApplied.should.be.Array();
        fixed.fixesApplied.length.should.equal(2);

        Solium.reset();
        done();
    });

    it("should warn about selfdestruct usage as it is deprecated since Solidity 0.8.18 (EIP-6049)", function(done) {
        let code = toContract("function close () { selfdestruct(msg.sender); }"),
            errors = Solium.lint(code, userConfig);

        errors.constructor.name.should.equal("Array");
        errors.length.should.equal(1);
        errors[0].message.should.containEql("selfdestruct");
        errors[0].message.should.containEql("deprecated");

        Solium.reset();
        done();
    });

});
