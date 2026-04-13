-- SpeakUp Database Schema
-- Run this in the Supabase SQL Editor

-- Sessions table
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  topic text,
  transcript text,
  duration_seconds int,
  scores jsonb
);

-- Enable Row Level Security
alter table sessions enable row level security;

-- Users can only see and modify their own sessions
create policy "Users can view own sessions"
  on sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own sessions"
  on sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own sessions"
  on sessions for delete
  using (auth.uid() = user_id);

-- Topics table (public read)
create table if not exists topics (
  id serial primary key,
  title text not null,
  description text,
  category text,
  difficulty text
);

alter table topics enable row level security;

create policy "Topics are publicly readable"
  on topics for select
  using (true);

-- Seed topics
insert into topics (title, description, category, difficulty) values
-- Storytelling - Beginner
('A childhood memory that shaped who you are', 'Tell a story from your childhood that influenced the person you became today.', 'storytelling', 'Beginner'),
('The best gift you ever received', 'Describe a gift — physical or not — that meant a lot to you and why.', 'storytelling', 'Beginner'),
('A time you were completely lost', 'Tell the story of a time you were lost — literally or figuratively — and how you found your way.', 'storytelling', 'Beginner'),
('Your first day at a new job or school', 'Walk us through what it felt like and what you experienced on your first day somewhere new.', 'storytelling', 'Beginner'),
('A meal that tells a story', 'Describe a memorable meal and why it was significant beyond just the food.', 'storytelling', 'Beginner'),

-- Storytelling - Intermediate
('A moment when you failed and what you learned', 'Describe a significant failure in your life and the lessons that came out of it.', 'storytelling', 'Intermediate'),
('The person who changed your perspective', 'Tell the story of someone who shifted the way you see the world.', 'storytelling', 'Intermediate'),
('A journey — real or metaphorical — that changed you', 'Describe a journey, trip, or path that transformed you in some way.', 'storytelling', 'Intermediate'),

-- Storytelling - Advanced
('The defining moment of your decade', 'Identify and tell the story of the single moment in the last ten years that defined your direction.', 'storytelling', 'Advanced'),
('A story that only you could tell', 'Tell a deeply personal story that nobody else could tell, only you.', 'storytelling', 'Advanced'),

-- Opinions - Beginner
('Should social media have age restrictions?', 'Share your opinion on whether social media platforms should restrict access to younger users.', 'opinions', 'Beginner'),
('Is remote work better than office work?', 'Make the case for whichever side you believe — or explain the nuance.', 'opinions', 'Beginner'),
('Should schools ban smartphones?', 'Argue your position on smartphone use in schools.', 'opinions', 'Beginner'),

-- Opinions - Intermediate
('Is hustle culture harmful or helpful?', 'Give your take on the modern obsession with productivity and working hard.', 'opinions', 'Intermediate'),
('Should AI-generated art be considered real art?', 'Explore your views on creativity, authorship, and what counts as art in the AI age.', 'opinions', 'Intermediate'),
('Is social media making us more or less empathetic?', 'Argue your position with examples.', 'opinions', 'Intermediate'),
('Should voting be mandatory?', 'Make a case for or against compulsory voting in democracies.', 'opinions', 'Intermediate'),

-- Opinions - Advanced
('Does free will actually exist?', 'Explore your philosophical take on human agency, determinism, and choice.', 'opinions', 'Advanced'),
('Is capitalism the best system we have?', 'Critically examine capitalism — its strengths, failures, and alternatives.', 'opinions', 'Advanced'),

-- Explaining Concepts - Beginner
('Explain the internet to someone from the 1800s', 'How would you describe the internet to a person who has never seen electricity?', 'explaining', 'Beginner'),
('How does a search engine work?', 'Explain search engines in plain, clear language a non-technical person could follow.', 'explaining', 'Beginner'),
('What is inflation and why does it matter?', 'Break down the concept of inflation simply and explain its real-world impact.', 'explaining', 'Beginner'),

-- Explaining Concepts - Intermediate
('Explain machine learning without using jargon', 'Describe what machine learning is and how it works using analogies and everyday examples.', 'explaining', 'Intermediate'),
('How does compound interest work and why is it powerful?', 'Explain compounding clearly and make it interesting.', 'explaining', 'Intermediate'),
('What is the scientific method and why does it matter?', 'Walk through how science works and why it is the best tool we have for understanding the world.', 'explaining', 'Intermediate'),

-- Personal Experiences - Beginner
('Describe your perfect day', 'Walk us through what your ideal day would look like from start to finish.', 'personal', 'Beginner'),
('What is a skill you are proud of learning?', 'Talk about something you taught yourself and how you got there.', 'personal', 'Beginner'),
('What does home mean to you?', 'Reflect on the concept of home — is it a place, people, or something else?', 'personal', 'Beginner'),

-- Personal Experiences - Intermediate
('What is the biggest risk you ever took?', 'Describe a time you stepped way outside your comfort zone and what came of it.', 'personal', 'Intermediate'),
('What belief have you changed your mind about?', 'Describe something you used to believe strongly that you no longer believe, and why you changed.', 'personal', 'Intermediate'),

-- Persuasion - Advanced
('Persuade me to try something I am afraid of', 'Pick something people are commonly afraid of and make the case for why they should try it.', 'persuasion', 'Advanced'),
('Make the case for reading books in the age of video', 'Convince a screen-obsessed person that reading books is worth their time.', 'persuasion', 'Advanced'),
('Persuade a pessimist that the world is getting better', 'Use evidence and emotion to convince a cynic that things are genuinely improving.', 'persuasion', 'Advanced');
