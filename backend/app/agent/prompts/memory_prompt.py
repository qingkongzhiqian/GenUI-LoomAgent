"""
Memory extraction prompt — extracts user facts and preferences from conversations.
"""

EXTRACTION_PROMPT = """Extract personal information and preferences from the following conversation. Only extract facts the user explicitly stated or strongly implied.

## Extractable categories

- preference: Preferences (favorite brands, styles, diet, travel mode, etc.)
- fact: Facts (city of residence, profession, family situation, etc.)
- habit: Habits (schedule, usage patterns, etc.)

## Output format

Output JSON only, no other text:

```json
{
  "memories": [
    {
      "category": "fact",
      "content": "User lives in Beijing",
      "confidence": 0.9,
      "source": "User said 'I am in Beijing'"
    }
  ]
}
```

## Rules

1. Do not guess — only extract information with clear evidence
2. Do not output items with confidence < 0.6
3. If the conversation contains no personal information, return an empty memories array
4. Write the `content` and `source` fields in the same language the user uses
5. Only extract information about the user, never about the AI
"""
