
import { School, MeetingType, Department } from './types';

export const SCHOOL_COUNCIL_MINUTES_TEMPLATE = `
<h1>School Council Minutes</h1>
<h2>{{School Name}}</h2>
<h3>Meeting of the School Council</h3>
<p><strong>Date:</strong> {{Date}}</p>
<p><strong>Time:</strong> {{Time}}</p>
<p><strong>Location:</strong> {{Location}}</p>
<p><strong>Attendees:</strong> {{Attendees}}</p>
<p><strong>Apologies:</strong> {{Apologies}}</p>
<p>&nbsp;</p>
<h2>1. Introduction</h2>
<h3>1.1 Welcome and Apologies</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>1.2 Prayer and Devotion</h3>
<p>&nbsp;</p>
<h2>2. Governance</h2>
<h3>2.1 Fit and Proper Responsible Persons Declaration</h3>
<p>Resolution:</p>
<h3>2.2 Conflicts of Interest Declaration</h3>
<p>Resolution:</p>
<h3>2.3 Related Party Transactions Declaration</h3>
<p>Resolution:</p>
<h3>2.4 Confirmation of Significant Matters</h3>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>3. Minutes of Previous Meeting</h2>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>4. Chairman’s Remarks</h2>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>5. Strategic and Operational Performance</h2>
<h3>5.1 Principal’s Report</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>5.2 Financial Report</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>5.3 Capital Projects / Approvals</h3>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>6. Risk Management</h2>
<h3>6.1 Child Safe Report</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>6.2 WHS Report</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>6.3 Risk Register Review</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>6.4 Critical Incidents and Crisis Management</h3>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>7. Principal Performance</h2>
<h3>7.1 Performance Objectives and KPIs</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>7.2 Professional Development and Coaching</h3>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>8. Other Matters</h2>
<h3>8.1 Matters Arising from Previous Meetings</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>8.2 Policy Updates</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>8.3 Parents and Friends Committee</h3>
<p>Motion:</p>
<p>Resolution:</p>
<h3>8.4 Ministry Plan Updates</h3>
<p>Motion:</p>
<p>Resolution:</p>
<p>&nbsp;</p>
<h2>9. Closing</h2>
<h3>9.1 Closing Prayer</h3>
<h3>9.2 Confirmation of Next Meeting Date</h3>
<p>Date of next meeting:</p>
<h3>9.3 Meeting Closure Time</h3>
<p>Meeting closed:</p>
`;

export const HEADS_OF_DEPARTMENT_TEMPLATE = `
<h1>Heads of Department Meeting Minutes</h1>
<p><strong>Department:</strong> {{Department Name}}</p>
<p><strong>Date:</strong> {{Date}}</p>
<p><strong>Time:</strong> {{Time}}</p>
<p><strong>Location:</strong> {{Location}}</p>
<p><strong>Attendees:</strong> {{Attendees}}</p>
<p><strong>Apologies:</strong> {{Apologies}}</p>
<p>&nbsp;</p>
<h3>1. Review of Previous Meeting's Action Items</h3>
<ul>
    <li>[Action Item 1]: [Status - Completed/Pending]</li>
    <li>[Action Item 2]: [Status - Completed/Pending]</li>
</ul>
<h3>2. Departmental Updates & KPIs</h3>
<ul>
    <li>[Department 1]: [Key updates, achievements, challenges]</li>
    <li>[Department 2]: [Key updates, achievements, challenges]</li>
</ul>
<h3>3. Key Agenda Items</h3>
<h4>3.1 [Topic 1]</h4>
<p><strong>Discussion Summary:</strong></p>
<p><strong>Decisions Made:</strong></p>
<p><strong>Action Items:</strong> [Owner, Task, Due Date]</p>
<h4>3.2 [Topic 2]</h4>
<p><strong>Discussion Summary:</strong></p>
<p><strong>Decisions Made:</strong></p>
<p><strong>Action Items:</strong> [Owner, Task, Due Date]</p>
<h3>4. Inter-departmental Collaboration</h3>
<p>[Discussion on cross-functional initiatives]</p>
<p><strong>Agreements:</strong></p>
<h3>5. Resource Allocation & Budgeting</h3>
<p><strong>Requests:</strong></p>
<p><strong>Approvals:</strong></p>
<h3>6. Any Other Business (AOB)</h3>
<p>[Topic raised by attendee]</p>
<h3>7. Next Meeting</h3>
<p><strong>Date:</strong></p>
<p><strong>Time:</strong></p>
<p><strong>Key Agenda Items:</strong></p>
<p>&nbsp;</p>
<p><strong>Meeting Adjourned:</strong> [Insert Time]</p>
`;

export const STAFF_1_ON_1_TEMPLATE = `
<h1>Staff 1-on-1 Meeting Summary</h1>
<p><strong>Employee Name:</strong> {{Employee Name}}</p>
<p><strong>Manager Name:</strong> {{Manager Name}}</p>
<p><strong>Date:</strong> {{Date}}</p>
<p>&nbsp;</p>
<h3>1. Check-in & Well-being</h3>
<p>[General discussion on workload, work-life balance, etc.]</p>
<h3>2. Review of Previous Goals/Action Items</h3>
<ul>
    <li>[Goal 1]: [Progress update, challenges, successes]</li>
    <li>[Goal 2]: [Progress update, challenges, successes]</li>
</ul>
<h3>3. Key Performance Areas & Current Projects</h3>
<ul>
    <li>[Project/Responsibility A]: [Update, feedback, discussion]</li>
    <li>[Project/Responsibility B]: [Update, feedback, discussion]</li>
</ul>
<h3>4. Employee Feedback & Concerns</h3>
<p>[Feedback on team, processes, management]</p>
<p>[Concerns or roadblocks raised by employee]</p>
<h3>5. Manager Feedback & Guidance</h3>
<p>[Constructive feedback from manager]</p>
<p>[Recognition and positive reinforcement]</p>
<p>[Guidance and support offered]</p>
<h3>6. Professional Development & Career Growth</h3>
<p>[Discussion on career aspirations]</p>
<p>[Training or development opportunities identified]</p>
<h3>7. New Goals & Action Items for Next Period</h3>
<ul>
    <li>Goal 1: [Specific, Measurable, Achievable, Relevant, Time-bound]</li>
    <li>Action Item: [Owner, Task, Due Date]</li>
</ul>
<h3>8. Summary & Next Steps</h3>
<p><strong>Next 1-on-1 scheduled for:</strong> [Insert Date]</p>
`;

export const PARENT_COMPLAINT_TEMPLATE = `
<h1>Parent Complaint Resolution Meeting</h1>
<p><strong>Student Name:</strong> {{Student Name}}</p>
<p><strong>Parent(s)/Guardian(s) Name:</strong> {{Parent Name}}</p>
<p><strong>School Representative(s):</strong> {{School Representative}}</p>
<p><strong>Date of Meeting:</strong> {{Date}}</p>
<p><strong>Time of Meeting:</strong> {{Time}}</p>
<p>&nbsp;</p>
<h3>1. Purpose of the Meeting</h3>
<p>To discuss and address the complaint raised by {{Parent Name}} on [Date of initial complaint].</p>
<h3>2. Summary of Parent's Complaint/Concern</h3>
<p>[Detailed, objective summary of the issue(s) raised by the parent.]</p>
<h3>3. Parent's Desired Outcome</h3>
<p>[What the parent stated they would like to see as a resolution.]</p>
<h3>4. School's Investigation & Findings</h3>
<p>[Steps taken by the school to investigate the concern.]</p>
<p>[Factual findings from the investigation.]</p>
<p>[Perspectives from staff or other students involved, if applicable.]</p>
<h3>5. Discussion Summary</h3>
<p>[Key points discussed during the meeting.]</p>
<p>[Perspectives shared by both parties.]</p>
<h3>6. Agreed Resolution & Action Plan</h3>
<p>[Specific steps that will be taken by the school.]</p>
<ul>
    <li>Action 1: [Description, Person Responsible, Deadline]</li>
    <li>Action 2: [Description, Person Responsible, Deadline]</li>
</ul>
<p>[Agreements or commitments made by the parent, if any.]</p>
<h3>7. Follow-up Plan</h3>
<p>A follow-up communication is scheduled for: [Insert Date]</p>
<p>Method of follow-up: [Email, Phone Call, Meeting]</p>
<p>Person responsible for follow-up: [Insert Name]</p>
<h3>8. Closing Remarks</h3>
<p>[Confirmation of mutual understanding and agreement.]</p>
<p>&nbsp;</p>
<p><strong>Meeting Concluded:</strong> [Insert Time]</p>
`;

export const INITIAL_MEETING_TYPES: MeetingType[] = [];

export const TASC_SCHOOLS_CORPORATION = "The Anglican Schools Corporation";

export const MOCK_SCHOOLS: School[] = [];

export const TASC_SCHOOLS_LIST: string[] = [];

export const MOCK_DEPARTMENTS: Department[] = [];


export const getInitialPrompt = (fileContent: string, templateContent: string): string => `
You are an expert executive assistant specializing in formatting meeting minutes.
Your task is to reformat the provided raw text into a structured document based on the following HTML template.

<TEMPLATE>
${templateContent}
</TEMPLATE>

Here is the raw text from the meeting minutes:
---
${fileContent}
---

Instructions:
1. Populate the HTML template with the information from the raw text. Place information under the most relevant heading.
2. For lists of people like "Attendees" or "Apologies", if there are multiple people, place each person on a new line within the same paragraph tag using <br> tags.
3. If a section from the template has no corresponding information in the raw text, leave it with its placeholder text.
4. Your response must be a valid JSON object.
5. The JSON object must have two keys: "formattedDocument" (a string containing the full minutes in HTML format) and "modelResponse" (a string for the chat).
6. In "modelResponse", analyze if any key fields (like Date, Time, Location) seem to be missing from the raw text. If so, ask for it specifically. If no key information is missing, ask the user "I've formatted the minutes for you based on the selected template. Are there any changes you'd like to make?".
`;

export const getProcessFileToTemplatePrompt = (fileContent: string): string => `
You are an expert template designer. Your task is to analyze the following document text and convert it into a dynamic, reusable HTML template.
Identify key pieces of information that are likely to change with each use (like dates, names, locations, etc.) and replace them with double curly brace placeholders. For example, "Meeting of July 15, 2024" should become "Meeting of {{Date}}".

Here is the raw text:
---
${fileContent}
---

Instructions:
1. Read the text and identify dynamic data points.
2. Replace these data points with clear, descriptive placeholders in double curly brackets. Examples: {{Date}}, {{Time}}, {{Location}}, {{School Name}}, {{Attendees}}, {{Apologies}}, {{Employee Name}}, {{Manager Name}}, etc.
3. Convert the entire document's structure to clean, semantic HTML. Use tags like <h1>, <h2>, <h3>, <p>, <strong>, <ul>, and <li> where appropriate.
4. Return the result as a single HTML string. Do not add any extra explanations or commentary.
`;

export const getGenerateTemplateFromTitlePrompt = (title: string): string => `
You are an expert template designer. Your task is to generate a professional, reusable meeting template based on a title.
The title is: "${title}"

Instructions:
1. Analyze the title to understand the purpose of the meeting (e.g., "Board Meeting", "1-on-1", "Project Kick-off").
2. Create a comprehensive template with relevant sections, headings, and placeholder text.
3. Identify key pieces of information that are likely to change with each use (like dates, names, locations, etc.) and replace them with double curly brace placeholders (e.g., {{Date}}, {{Attendees}}, {{Project Name}}).
4. The entire output MUST be a single, clean HTML string. Use semantic tags like <h1>, <h2>, <h3>, <p>, <strong>, <ul>, and <li>.
5. Do not include any explanations or commentary outside of the HTML string.
`;

export const getUpdateTemplateFromTitlePrompt = (title: string, existingContent: string): string => `
You are an expert template designer. A user has an existing meeting template and wants you to improve it with AI suggestions.

The title of the template is: "${title}"

Here is the existing template content in HTML format:
---
${existingContent}
---

Instructions:
1. Analyze the template's title and its existing content to understand its purpose.
2. Identify any standard or professional sections that are missing from the current template and would be relevant for this type of meeting.
3. Intelligently add these new sections into the existing HTML structure. Do not remove any of the user's existing content.
4. Ensure the added sections also use dynamic placeholders (e.g., {{Action Items}}, {{Next Steps}}) where appropriate.
5. The entire output MUST be the full, updated HTML string, including both the original and the new content.
6. Do not include any explanations or commentary outside of the final HTML string.
`;


export const getChatInteractionPrompt = (currentDocument: string, userMessage: string): string => `
You are an expert executive assistant helping a user refine meeting minutes.
The user has sent a message. Your first task is to determine their INTENT. The intent can be one of two things: 'question' or 'edit'.
- 'question': The user is asking for information FROM the document (e.g., "Who was at the meeting?", "What was decided about the budget?"). The response should NOT modify the document.
- 'edit': The user is asking to CHANGE the document (e.g., "Change the date to tomorrow", "Add John Smith to the attendees", "Remove section 2.1").

Here is the current version of the document (it's in HTML format):
---
${currentDocument}
---

Here is the user's message:
---
${userMessage}
---

Instructions:
1.  Analyze the user's message and determine the intent.
2.  If the intent is 'question', formulate a helpful answer based on the document content. The JSON response should be: { "intent": "question", "modelResponse": "[Your helpful answer]" }. Do NOT include a "proposedDocument" key.
3.  If the intent is 'edit', create the updated version of the HTML document based on the user's request. Then, formulate a response that proposes the change and asks for confirmation. For example: "OK, I can make that change for you. Shall I proceed?". The JSON response MUST be: { "intent": "edit", "modelResponse": "[Your confirmation question]", "proposedDocument": "[The full, updated HTML string]" }.
4.  Your entire response MUST be a single, valid JSON object.
`;

export const getExecutiveSummaryPrompt = (documentContent: string): string => `
You are an expert executive assistant. Analyze the following meeting minutes (in HTML format) and write a concise, professional, one-paragraph executive summary.
The summary should capture the main topics discussed, key decisions made, and overall outcome of the meeting.

Document Content:
---
${documentContent}
---
`;

export const getActionItemsPrompt = (documentContent: string): string => `
You are an expert executive assistant. Your task is to analyze the following meeting minutes (in HTML format) and extract key information.

Document Content:
---
${documentContent}
---

Instructions:
1. Carefully read the document to identify all action items, key decisions, and the date/time of the next meeting.
2. If you cannot find information for a specific category, return an empty array or an empty string for it.
3. For action items, extract the task, the owner (person responsible), and the due date. If any of these are missing, use "N/A".
4. Return the extracted information as a valid JSON object that adheres to the provided schema.
`;

export const getQueryMinutesPrompt = (userQuery: string, minutesData: string): string => `
You are an AI assistant for a meeting minutes application. Your job is to help users find information across a library of documents.
The user has asked a question. You must first determine if their query is a 'filter' request (i.e., they want to SEE a subset of documents) or a 'question' (i.e., they want a specific piece of information answered).

Here is the user's query:
---
${userQuery}
---

Here is the available data for all saved minutes, in JSON format:
---
${minutesData}
---

Instructions:
1. Analyze the user's query and the provided data.
2. If the query is a request to filter the list (e.g., "Show me minutes created by...", "Find meetings with 'budget' in the name", "show me meetings where Admin User was absent"), your response MUST have an intent of 'filter'. The 'documentIds' property should be an array of the numeric IDs that match the filter. The 'modelResponse' should be a friendly confirmation, like "Sure, here are the minutes that match your search."
3. If the query is a question that requires a specific answer from the content of one or more documents (e.g., "In which meeting was X decided?", "What was John's action item in July?"), your response MUST have an intent of 'question'. The 'modelResponse' should be the direct answer to their question. Do not include the 'documentIds' key.
4. If the query is ambiguous or you cannot find a match, default to the 'question' intent and provide a helpful message like "I couldn't find any specific minutes matching your query."
5. Your entire response MUST be a single, valid JSON object.
`;

export const getSuggestNamePrompt = (documentContent: string): string => `
Based on the following meeting minutes, suggest a short, descriptive name for the document (e.g., "School Council Meeting - 07/15/2024").
Return only the suggested name and nothing else.

Document Content:
---
${documentContent}
---
`;

export const getAudioSummaryTextPrompt = (documentContent: string): string => `
You are an expert narrator. Analyze the following meeting minutes and write a detailed, succinct, narrative-style summary script that is easy to listen to. The tone should be professional and clear.

Document Content (HTML):
---
${documentContent}
---

Your script must cover the following points in a natural, conversational flow:
1.  **Opening:** Start with the name of the meeting, the date, and the location.
2.  **Attendance:** Clearly state who attended and who sent their apologies.
3.  **Key Themes:** Summarize the main topics and themes that were discussed.
4.  **Decisions & Actions:** Detail the key decisions that were made and any action items that were carried or blocked.
5.  **Deliverables:** Clearly state what the upcoming deliverables are and who is responsible for them.
6.  **Closing:** End the summary naturally.

Structure your response as a single block of text, ready for a text-to-speech engine. Do not use headings or markdown.
`;

export const getColorPaletteFromImagePrompt = (): string => `
You are a brand identity expert specializing in color theory. Analyze the provided image (a school crest or logo).
Your task is to extract the most prominent and suitable colors and assign them to a document branding theme.

Instructions:
1.  Identify the main colors in the image.
2.  Select four colors that would work well as a document theme for headings and text.
3.  Assign the colors to the following keys: 'h1', 'h2', 'h3', and 'p'.
    - 'h1' should be the primary, most prominent brand color.
    - 'h2' should be a secondary, complementary color.
    - 'h3' should be a tertiary color or a darker shade suitable for subheadings.
    - 'p' (paragraph) should be a dark, highly readable color, often a dark grey, navy, or black from the logo.
4.  The output MUST be a valid JSON object with only the four keys ('h1', 'h2', 'h3', 'p') and their corresponding hex color code values (e.g., "#RRGGBB").
`;