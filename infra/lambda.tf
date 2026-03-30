data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "${var.project_name}-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_lambda_function" "api" {
  function_name = "${var.project_name}-api"
  role          = aws_iam_role.lambda.arn
  handler       = "dist/lambda.lambdaHandler"
  runtime       = "nodejs20.x"
  timeout       = 30
  memory_size   = 512
  filename      = "${path.module}/../packages/backend/lambda.zip"
  source_code_hash = filebase64sha256("${path.module}/../packages/backend/lambda.zip")

  environment {
    variables = {
      NODE_ENV     = "production"
      DATABASE_URL = var.database_url
      JWT_SECRET   = var.jwt_secret
      CORS_ORIGIN  = "*"
    }
  }
}

resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"

  cors {
    allow_origins     = ["*"]
    allow_methods     = ["*"]
    allow_headers     = ["Authorization", "Content-Type"]
    max_age           = 86400
  }
}
