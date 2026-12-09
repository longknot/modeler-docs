for (const file of ["content", "examples", "tutorials", "deployment"])
  await import(`../test/${file}.test.mjs`);
