<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subject }}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#14181c;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
        {{ $preheader }}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;margin:0;padding:24px 0;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;">
                    <tr>
                        <td style="padding:0 20px 18px 20px;">
                            <table role="presentation" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding-right:12px;vertical-align:middle;">
                                        <img src="{{ asset('apple-touch-icon.png') }}" alt="" width="36" height="36" style="display:block;border:0;border-radius:9px;">
                                    </td>
                                    <td style="font-size:22px;font-weight:700;letter-spacing:-0.03em;color:#14181c;">
                                        RealUptime
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:0 20px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #dce1e4;border-radius:24px;overflow:hidden;">
                                <tr>
                                    <td style="padding:28px 28px 22px 28px;background:#edf9fc;border-bottom:1px solid #dce1e4;">
                                        <div style="font-size:11px;line-height:1.4;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#126478;">
                                            {{ $eyebrow }}
                                        </div>
                                        <div style="margin-top:14px;">
                                            <span style="display:inline-block;padding:7px 12px;border-radius:999px;background:#ffffff;border:1px solid #c9e0e5;font-size:12px;font-weight:700;color:#126478;">
                                                {{ $toneLabel }}
                                            </span>
                                        </div>
                                        <h1 style="margin:18px 0 0 0;font-size:34px;line-height:1.08;font-weight:700;letter-spacing:-0.05em;color:#14181c;">
                                            {{ $title }}
                                        </h1>
                                        <p style="margin:16px 0 0 0;font-size:16px;line-height:1.7;color:#46565e;">
                                            {{ $intro }}
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:24px 28px 18px 28px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                            @foreach ($details as $detail)
                                                <tr>
                                                    <td style="padding:0 0 14px 0;border-bottom:1px solid #dce1e4;">
                                                        <div style="font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#56606a;">
                                                            {{ $detail['label'] }}
                                                        </div>
                                                        <div style="margin-top:8px;font-size:16px;line-height:1.6;color:#14181c;">
                                                            {{ $detail['value'] }}
                                                        </div>
                                                    </td>
                                                </tr>
                                            @endforeach
                                        </table>

                                        @if (! empty($buttonUrl) && ! empty($buttonLabel))
                                            <div style="padding-top:24px;">
                                                <a href="{{ $buttonUrl }}" style="display:inline-block;padding:14px 22px;border-radius:16px;background:#83e6ff;color:#101619;font-size:15px;font-weight:700;text-decoration:none;">
                                                    {{ $buttonLabel }}
                                                </a>
                                            </div>
                                        @endif
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 28px 0 28px;text-align:center;font-size:12px;line-height:1.7;color:#56606a;">
                            {{ $footnote }}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
