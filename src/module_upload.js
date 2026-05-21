const module_upload = { //Handles validation of JSON passed into Server Side app.js
    validate_semester_JSON(user_JSON){ //This is exclusively for the semester upload as it contains more information 
        try{
            if(!user_JSON.name || String(user_JSON.name).length > 30) {
              return user_JSON.name ? "Semester name too long" : "Semester name is required";
            }

            //Date Validation
            startDate = new Date(user_JSON.startDate)
            endDate = new Date(user_JSON.endDate)
            if(startDate == "Invalid Date" || endDate == "Invalid Date"){ return "Start or End date invalid (Syntax error?)"; }
            if(startDate > endDate) { return "Start Date is larger than End Date"; }

            //Modules - hands to the regular module validation function individually
            modules = user_JSON.modules
            if(modules instanceof Array){
                for( var i = 0; i < modules.length; i++) {
                    result = this.validate_module(modules[i])
                    if(result != "passed") { return result; }
                }
            } else{ return "Modules not read as array"; }

            return "passed";

        } catch(err){ // Avoids crashing the server. Will happen if the JSON does not contain the field the program is looking for
            console.log(err);
            return "Ran into an error parsing. Perhaps a JSON field was misspelled";
        }
    },
    
    validate_module(user_JSON){
        try{
            if (!user_JSON.code || !user_JSON.name) {
              return "Module must include code and name.";
            }
            if(typeof user_JSON.name != "string" || user_JSON.name.length > 100) { return  "Name was not a string or exceeded 100 characters"; }
            
            var code_match = /[A-Z]{2,4}-[0-9]{4}[A-Z]\b/
            if(!(code_match.test(user_JSON.code))) { return "Module code did not match specifications"; }

            // Assessments is an optional category
            if(user_JSON.assessments !== undefined){
                let assessments = user_JSON.assessments
                if(assessments instanceof Array){ //I tried to think of a more efficient way of doing this but each test is different
                    for( var i = 0; i < assessments.length; i++) {
                        result = this.validate_assessments(assessments[i])
                        if(result != "passed") { return result; }
                    }
                } else{ return "Asessment Array Invalid"; }
            }
        
        } catch(err){
            console.log("An Error Occured: ")
            console.log(err);
            return "Ran into an error parsing. Perhapsa JSON field was misspelled";
        }
        
        return "passed";
    },

    validate_assessments(user_JSON){
        try{
            if(typeof user_JSON.name != "string" || user_JSON.name.length > 100) {
              return "Assessment name not a string or is greater than 100 characters";
            }

            var accepted = ["coursework", "assessment", "exam"]
            if(!accepted.includes(user_JSON.type)) { return "Assessment Type Invalid"; }

            const weightRaw =
              user_JSON.weighting != null ? user_JSON.weighting : user_JSON.weight;
            const weight = Number(weightRaw);
            if (Number.isNaN(weight) || weight > 100 || weight < 0) {
              return "Assessment Weight is out of range (between 0-100)";
            }
            if(!user_JSON.deadline || new Date(user_JSON.deadline)== "Invalid Date"){
              return "Assessment Deadline Invalid";
            }

        } catch (err){
            console.log("An Error Occured: ")
            console.log(err);
            return "Ran into an error parsing. Perhaps the JSON field was misspelled";
        }
        return "passed";
    }
}

module.exports = module_upload;