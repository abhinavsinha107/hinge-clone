create policy "select_children_public"
on "public"."children"
as permissive
for select
to public
using (true);

create policy "select_family_plans_public"
on "public"."family_plans"
as permissive
for select
to public
using (true);

create policy "select_covid_vaccine_public"
on "public"."covid_vaccine"
as permissive
for select
to public
using (true);


create policy "select_zodiac_signs_public"
on "public"."zodiac_signs"
as permissive
for select
to public
using (true);

create policy "select_genders_public"
on "public"."genders"
as permissive
for select
to public
using (true);

create policy "select_sexualities_public"
on "public"."sexualities"
as permissive
for select
to public
using (true);


create policy "select_ethnicities_public"
on "public"."ethnicities"
as permissive
for select
to public
using (true);

create policy "select_pronouns_public"
on "public"."pronouns"
as permissive
for select
to public
using (true);

create policy "select_pets_public"
on "public"."pets"
as permissive
for select
to public
using (true);

create policy "select_prompts_public"
on "public"."prompts"
as permissive
for select
to public
using (true);

create policy "select_activity_levels_public"
on "public"."activity_levels"
as permissive
for select
to public
using (true);

create policy "select_education_levels_public"
on "public"."education_levels"
as permissive
for select
to public
using (true);

create policy "select_alcohol_public"
on "public"."alcohol"
as permissive
for select
to public
using (true);

create policy "select_smoking_public"
on "public"."smoking"
as permissive
for select
to public
using (true);

create policy "select_looking_for_public"
on "public"."looking_for"
as permissive
for select
to public
using (true);

create policy "select_religions_public"
on "public"."religions"
as permissive
for select
to public
using (true);

create policy "select_political_orientations_public"
on "public"."political_orientations"
as permissive
for select
to public
using (true);

create policy "select_job_titles_public"
on "public"."job_titles"
as permissive
for select
to public
using (true);

create policy "select_interests_public"
on "public"."interests"
as permissive
for select
to public
using (true);

create policy "select_causes_public"
on "public"."causes"
as permissive
for select
to public
using (true);

create policy "select_qualities_public"
on "public"."qualities"
as permissive
for select
to public
using (true);

-- RLS policies for junction tables
create policy "profile_interests_policy"
on "public"."profile_interests"
as permissive
for all
to authenticated
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

create policy "profile_causes_policy"
on "public"."profile_causes"
as permissive
for all
to authenticated
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

create policy "profile_qualities_policy"
on "public"."profile_qualities"
as permissive
for all
to authenticated
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);
