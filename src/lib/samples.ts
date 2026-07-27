export const SAMPLES: Record<string, unknown> = {
  "Overly broad admin": {
    Version: "2012-10-17",
    Statement: [
      { Sid: "FullAdmin", Effect: "Allow", Action: "*", Resource: "*" },
    ],
  },
  "PassRole without condition": {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "LaunchEC2",
        Effect: "Allow",
        Action: ["ec2:RunInstances", "iam:PassRole"],
        Resource: "*",
      },
    ],
  },
  "Scoped S3 read (safe)": {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "ReadBucket",
        Effect: "Allow",
        Action: ["s3:GetObject", "s3:ListBucket"],
        Resource: [
          "arn:aws:s3:::pay10-reports",
          "arn:aws:s3:::pay10-reports/*",
        ],
        Condition: {
          Bool: { "aws:SecureTransport": "true" },
        },
      },
    ],
  },
  "Wildcard IAM write": {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "IamWrite",
        Effect: "Allow",
        Action: "iam:*",
        Resource: "*",
      },
    ],
  },
};
