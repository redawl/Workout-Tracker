CREATE TABLE IF NOT EXISTS WT_USER (
    id varchar(36) primary key
);

CREATE TABLE IF NOT EXISTS WORKOUT (
    id BIGSERIAL primary key,
    workout_date date NOT NULL,
    user_id varchar(36) NOT NULL,
    constraint fk_user_id foreign key (user_id) references WT_USER (id) ON DELETE CASCADE,
    UNIQUE (workout_date, user_id)
);

CREATE TABLE IF NOT EXISTS EXERCISE (
    id BIGSERIAL primary key,
    workout_id BIGSERIAL NOT NULL,
    user_id varchar(36) NOT NULL,
    name varchar(200) NOT NULL,
    lbs  int NOT NULL,
    reps int NOT NULL,
    sets int NOT NULL,
    constraint fk_workout_id foreign key (workout_id) references WORKOUT (id) ON DELETE CASCADE,
    constraint fk_user_id foreign key (user_id) references WT_USER (id)
);

CREATE DATABASE supertokens;

