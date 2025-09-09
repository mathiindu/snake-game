package com.game.snakegame.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.game.snakegame.model.Score;
import com.game.snakegame.service.ScoreService;

@RestController
@RequestMapping("/api")
public class ScoreController {

	@Autowired
    private ScoreService service;

    @PostMapping("/score")
    public Score saveScore(@RequestBody Score score) {
        return service.saveScore(score);
    }

    @GetMapping("/leaderboard")
    public List<Score> getLeaderboard() {
        return service.getLeaderboard();
    }
    
    @DeleteMapping("/score/reset")
    public ResponseEntity<String> resetScores() {
        service.deleteAll();
        return ResponseEntity.ok("Scores cleared");
    }

}
