for (const file of ["content", "examples", "tutorials", "deployment", "game"])
  await import(`../test/${file}.test.mjs`);
