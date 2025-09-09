package com.game.snakegame.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.game.snakegame.model.Score;
import com.game.snakegame.repository.ScoreRepository;

@Service
public class ScoreService {
	@Autowired
	private ScoreRepository repo;
	
	public Score saveScore(Score score) {
	    return repo.save(score);
	}
	
	public List<Score> getLeaderboard() {
	    return repo.findTop10ByOrderByPointsDesc();
	}

	public void deleteAll() {
		repo.deleteAll();		
	}
}
