function getEnvOrThrow(name: string) {
  const value = process.env[name]
  if (value === undefined || value.trim() === "")
    throw new Error(`Specify the value for the variable ${name} in the application environment`)
  return value
}

function getPortOrThrow(name: string) {
  const value = Number(getEnvOrThrow(name))
  if (!Number.isInteger(value) || value < 1 || value > 65535)
    throw new Error(`The ${name} value in .env is specified incorrectly.`)
  return value
}

export const appConfig = {
  port: getPortOrThrow("PORT"),
  openaiApiKey: getEnvOrThrow("OPENAI_API_KEY"),
  openaiModel: getEnvOrThrow("OPENAI_MODEL")
}
