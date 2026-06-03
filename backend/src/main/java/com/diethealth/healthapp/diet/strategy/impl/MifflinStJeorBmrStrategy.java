package com.diethealth.healthapp.diet.strategy.impl;

import com.diethealth.healthapp.diet.strategy.BmrStrategy;
import com.diethealth.healthapp.model.UserQuestionnaire;
import org.springframework.stereotype.Component;

@Component // Spring singleton bean
public class MifflinStJeorBmrStrategy implements BmrStrategy {
    @Override
    public Double calculate(UserQuestionnaire q) {
        if (q == null) return null;
        double weight = q.getWeightKg().doubleValue();
        double height = q.getHeightCm().doubleValue();
        int age = q.getAge();

        if ("Male".equalsIgnoreCase(q.getGender())) {
            return 10 * weight + 6.25 * height - 5 * age + 5;
        } else {
            return 10 * weight + 6.25 * height - 5 * age - 161;
        }
        // identical to your old private method
    }
}
