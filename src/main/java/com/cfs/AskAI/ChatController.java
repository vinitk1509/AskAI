package com.cfs.AskAI;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.google.genai.GoogleGenAiChatModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin
public class ChatController {
    private final ChatClient chatClient;

    @Autowired
    public ChatController(GoogleGenAiChatModel googleGenAiChatModel)
    {
        this.chatClient= ChatClient.create(googleGenAiChatModel);
    }


    @PostMapping
    public Map<String, String> chat(@RequestBody Map<String, String> body)
    {
        String question = body.get("question");
        String answer = chatClient.prompt()
                .user(question)
                .call()
                .content();
        return Map.of("answer", answer);
    }

    @GetMapping("/sample")
    public Map<String, String> sampleQuestion() {
        String prompt = "Provide a single, concise, user-facing question (one sentence) suitable for prompting an AI. Reply only with the question and nothing else.";
        String question = chatClient.prompt()
                .user(prompt)
                .call()
                .content();
        if (question == null) question = "";
        return Map.of("question", question.trim());
    }
}
