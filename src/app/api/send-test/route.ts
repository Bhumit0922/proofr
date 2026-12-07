import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode === "custom_smtp" ? "custom_smtp" : "ethereal";
    const testRecipient = String(body.testRecipient || "").trim();
    const subject = String(body.subject || "").trim();
    const emailBody = String(body.body || "").trim();
    const intendedFounderEmail = String(body.intendedFounderEmail || "").trim();
    const founderName = String(body.founderName || "Founder").trim();
    const startupName = String(body.startupName || "Startup").trim();

    if (!subject || !emailBody) {
      return NextResponse.json(
        { error: "Subject and email body are required." },
        { status: 400 }
      );
    }

    // Safety guard: never send real emails to startup founders during the assignment
    if (
      intendedFounderEmail &&
      testRecipient &&
      intendedFounderEmail.toLowerCase() === testRecipient.toLowerCase()
    ) {
      return NextResponse.json(
        {
          error:
            "Safety block: Test recipient cannot be the real founder email during the assignment. Use your own test email or Ethereal Sandbox.",
        },
        { status: 403 }
      );
    }

    const wrappedHeader = `[ASSIGNMENT TEST SEND — Intended target: ${founderName} at ${startupName} <${intendedFounderEmail || "inferred"}>]\n\n`;
    const fullText = `${wrappedHeader}${emailBody}`;

    if (mode === "custom_smtp") {
      const smtpHost = String(body.smtpHost || "smtp.gmail.com").trim();
      const smtpPort = Number(body.smtpPort || 465);
      const smtpUser = String(body.smtpUser || "").trim();
      const smtpPass = String(body.smtpPass || "").trim();

      if (!smtpUser || !smtpPass || !testRecipient) {
        return NextResponse.json(
          {
            error:
              "For Personal SMTP / Gmail test send, enter your SMTP email, App Password, and test recipient address.",
          },
          { status: 400 }
        );
      }

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: smtpUser,
        to: testRecipient,
        subject: `[Test] ${subject}`,
        text: fullText,
      });

      return NextResponse.json({
        ok: true,
        mode: "custom_smtp",
        messageId: info.messageId,
        sentTo: testRecipient,
        sentAt: new Date().toISOString(),
      });
    }

    // Default: Zero-config Ethereal Email test SMTP sandbox (free, no API keys)
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const recipient = testRecipient || testAccount.user;
    const info = await transporter.sendMail({
      from: `"WarmLine Test Sender" <${testAccount.user}>`,
      to: recipient,
      subject: `[Test] ${subject}`,
      text: fullText,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;

    return NextResponse.json({
      ok: true,
      mode: "ethereal",
      messageId: info.messageId,
      sentTo: recipient,
      previewUrl,
      sentAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Test send error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Test send failed: ${err.message}`
            : "Test send failed.",
      },
      { status: 500 }
    );
  }
}
