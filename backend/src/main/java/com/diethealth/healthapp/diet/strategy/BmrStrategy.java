package com.diethealth.healthapp.diet.strategy;

import com.diethealth.healthapp.model.UserQuestionnaire;

public interface BmrStrategy {
    Double calculate(UserQuestionnaire q);
}
