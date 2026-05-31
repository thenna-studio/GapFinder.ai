import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { email, content } = await req.json();

    if (!email || !content) {
      return NextResponse.json({ error: "Missing email or content" }, { status: 400 });
    }

    // Simulate network delay for sending an email (1.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // In a real application, you would use an SMTP service here like Resend or SendGrid:
    // await resend.emails.send({
    //   from: 'GapFinder <hello@gapfinder.ai>',
    //   to: [email],
    //   subject: 'Your Startup Ideas from GapFinder.ai',
    //   text: 'Attached is your exported text file.',
    //   attachments: [{ filename: 'GapFinder_Ideas.txt', content }]
    // });

    // Mock success
    return NextResponse.json({ success: true, message: `Mock email sent to ${email}` });
  } catch (error) {
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
