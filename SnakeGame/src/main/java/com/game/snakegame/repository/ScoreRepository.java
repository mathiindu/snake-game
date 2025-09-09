package com.game.snakegame.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.game.snakegame.model.Score;

public interface ScoreRepository extends JpaRepository<Score, Long> {
    List<Score> findTop10ByOrderByPointsDesc();
}
