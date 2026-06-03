package com.diethealth.healthapp.repository;

import com.diethealth.healthapp.model.UserQuestionnaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserQuestionnaireRepository extends JpaRepository<UserQuestionnaire, Long> {
    Optional<UserQuestionnaire> findByUserId(Integer userId);
    boolean existsByUserId(Integer userId);
}
