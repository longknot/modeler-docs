for (const file of ["content", "examples", "tutorials"])
  await import(`../test/${file}.test.mjs`);
