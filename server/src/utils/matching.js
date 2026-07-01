export function calculateJobMatch(userSkills, requiredSkills) {
  const levelScore = { Beginner: 1, Intermediate: 2, Advanced: 3 };
  const normalizedUserSkills = new Map(
    userSkills.map((entry) => [
      entry.skill.name.toLowerCase(),
      {
        name: entry.skill.name,
        category: entry.skill.category,
        proficiency: entry.proficiency,
        progress: entry.progress
      }
    ])
  );

  const matchedSkills = [];
  const missingSkills = [];
  let score = 0;

  requiredSkills.forEach((jobSkill) => {
    const requiredName = jobSkill.skill.name.toLowerCase();
    const userSkill = normalizedUserSkills.get(requiredName);
    const weight = jobSkill.weight || 1;

    if (userSkill) {
      const proficiencyRatio = Math.min(
        1,
        (levelScore[userSkill.proficiency] || 1) / (levelScore[jobSkill.requiredProficiency] || 1)
      );
      matchedSkills.push({
        name: jobSkill.skill.name,
        requiredProficiency: jobSkill.requiredProficiency,
        userProficiency: userSkill.proficiency,
        proficiencyFit: Math.round(proficiencyRatio * 100)
      });
      score += weight * proficiencyRatio;
    } else {
      missingSkills.push({
        name: jobSkill.skill.name,
        category: jobSkill.skill.category,
        requiredProficiency: jobSkill.requiredProficiency
      });
    }
  });

  const totalWeight = requiredSkills.reduce((sum, item) => sum + (item.weight || 1), 0);
  const percentage = totalWeight === 0 ? 0 : Math.round((score / totalWeight) * 100);

  return { percentage, matchedSkills, missingSkills };
}
