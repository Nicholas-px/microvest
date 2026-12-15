<?php
/**
 * Microvest Credit Limited - site form handler.
 *
 * SET THESE BEFORE LAUNCH:
 *   $recipient  - the mailbox that receives website enquiries
 *   $fromDomain - a mailbox on your own domain, used as the envelope sender.
 *
 * Handles: contact, loan application, job application, profile preview and
 * motorbike notify-me. Requires a PHP host with mail(); swap mail() for
 * SMTP/PHPMailer on production.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
$recipient  = 'info@microvest.co.tz';  // Microvest inbox
$fromDomain = 'no-reply@microvest.co.tz'; // Envelope sender on the Microvest domain
$siteName   = 'Microvest Credit Limited';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function field($key) {
    return isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
}

function clean_line($value) {
    // Strip CR/LF so user input cannot inject extra mail headers.
    return str_replace(array("\r", "\n", "%0a", "%0d"), ' ', $value);
}

function e($value) {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

// ---------------------------------------------------------------------------
// Read and validate
// ---------------------------------------------------------------------------
$allowed = array('contact', 'application', 'job', 'notify', 'profile');
$formType = field('form_type');
if (!in_array($formType, $allowed, true)) {
    $formType = 'contact';
}

$name    = clean_line(field('name'));
$email   = clean_line(field('email'));
$phone   = clean_line(field('phone'));
$subject = clean_line(field('subject'));
$message = field('message');
$consent = field('consent');

$errors = array();
if ($formType === 'notify') {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please enter a valid email address.';
    }
} else {
    if ($name === '') {
        $errors[] = 'Please enter your name.';
    }
    if (in_array($formType, array('contact', 'job'), true) && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please enter a valid email address.';
    }
    if ($formType === 'contact' && $message === '') {
        $errors[] = 'Please enter a message.';
    }
    if (in_array($formType, array('contact', 'job', 'application'), true) && $consent === '') {
        $errors[] = 'Please confirm that you agree to the privacy notice.';
    }
}

if (empty($errors)) {
    $lines = array();
    $labels = array(
        'contact'     => 'Website contact form',
        'application' => 'Loan application',
        'job'         => 'Job application',
        'notify'      => 'Motorbike loan notify-me',
        'profile'     => 'Portal profile preview'
    );
    $lines[] = 'Form: ' . $labels[$formType];
    if ($name !== '')    { $lines[] = 'Name: ' . $name; }
    if ($email !== '')   { $lines[] = 'Email: ' . $email; }
    if ($phone !== '')   { $lines[] = 'Phone: ' . $phone; }
    if ($subject !== '') { $lines[] = 'Subject: ' . $subject; }

    if ($formType === 'application') {
        $appFields = array(
            'loanType' => 'Loan type',
            'amount' => 'Amount (TZS)',
            'months' => 'Period (months)',
            'purpose' => 'Purpose',
            'fullName' => 'Full name',
            'nida' => 'NIDA number',
            'dob' => 'Date of birth',
            'region' => 'Region',
            'district' => 'District',
            'ward' => 'Ward / street',
            'employment' => 'Employment or business',
            'next_of_kin_name' => 'Next of kin',
            'next_of_kin_phone' => 'Next of kin phone',
            'guarantor_name' => 'Guarantor (mdhamini)',
            'guarantor_phone' => 'Guarantor phone',
            'guarantor_relationship' => 'Relationship',
            'guarantor_nida' => 'Guarantor NIDA',
            'instalment' => 'Indicative instalment',
            'totalInterest' => 'Total interest',
            'totalPayable' => 'Total payable',
            'rate' => 'Rate note'
        );
        foreach ($appFields as $key => $label) {
            $value = clean_line(field($key));
            if ($value !== '') {
                $lines[] = $label . ': ' . $value;
            }
        }

        $docFields = array(
            'doc_national_id' => 'NIDA / ID copy',
            'doc_photo'       => 'Passport-size photo',
            'doc_residence'   => 'Proof of residence',
            'doc_income'      => 'Business licence / income proof',
            'doc_guarantor'   => 'Guarantor ID'
        );
        $attached = array();
        foreach ($docFields as $key => $label) {
            if (!empty($_FILES[$key]['name'])) {
                $attached[] = $label . ' (' . clean_line($_FILES[$key]['name']) . ')';
            }
        }
        $lines[] = '';
        $lines[] = 'Documents selected in the form:';
        $lines[] = $attached ? '- ' . implode("\n- ", $attached) : '(none)';
        $lines[] = '';
        $lines[] = 'NOTE: file contents are not transmitted by this script.';
        $lines[] = 'Ask the applicant to bring or send the documents through the';
        $lines[] = 'secure channel confirmed by Microvest.';
    } elseif ($formType === 'job') {
        $lines[] = 'Position: ' . clean_line(field('position'));
        if (!empty($_FILES['cv']['name'])) {
            $lines[] = 'CV selected: ' . clean_line($_FILES['cv']['name']) . ' (not transmitted by this script)';
        }
        $lines[] = '';
        $lines[] = 'Cover letter:';
        $lines[] = $message !== '' ? $message : '(none)';
    } elseif ($formType === 'profile') {
        $lines[] = 'Region: ' . clean_line(field('region'));
        $lines[] = 'District: ' . clean_line(field('district'));
        $lines[] = 'Ward: ' . clean_line(field('ward'));
        $lines[] = 'SMS reminders: ' . (field('notify_sms') !== '' ? 'Yes' : 'No');
        $lines[] = 'Email reminders: ' . (field('notify_email') !== '' ? 'Yes' : 'No');
        $lines[] = '';
        $lines[] = 'NOTE: this is the front-end portal preview. No live account was changed.';
    } elseif ($formType === 'notify') {
        $lines[] = 'Requested notification when motorbike loans launch.';
    } else {
        $lines[] = '';
        $lines[] = 'Message:';
        $lines[] = $message !== '' ? $message : '(none)';
    }

    $body = implode("\n", $lines);
    $subjects = array(
        'contact'     => 'website enquiry',
        'application' => 'loan application',
        'job'         => 'job application',
        'notify'      => 'motorbike launch notification',
        'profile'     => 'portal profile preview'
    );
    $subjectLine = $siteName . ' - ' . $subjects[$formType];
    if ($subject !== '') {
        $subjectLine .= ': ' . $subject;
    }

    $headers   = array();
    $headers[] = 'From: ' . $siteName . ' <' . $fromDomain . '>';
    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $email;
    }
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $headers[] = 'X-Mailer: PHP/' . phpversion();

    $sent = @mail($recipient, $subjectLine, $body, implode("\r\n", $headers));

    if ($sent) {
        $heading = 'Thank you - your message has been sent.';
        $copy    = 'We have received your details and will respond during working hours. If your enquiry is urgent, please call us.';
        if ($formType === 'notify') {
            $heading = 'Thank you - we will let you know.';
            $copy    = 'We have saved your email address and will contact you when motorbike loans launch.';
        }
    } else {
        $heading = 'We could not send your message.';
        $copy    = 'The mail server did not accept the message. Please call us or try again later.';
    }
} else {
    $heading = 'Please check the form.';
    $copy    = implode(' ', $errors);
}

// ---------------------------------------------------------------------------
// Response page
// ---------------------------------------------------------------------------
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo e($heading); ?> | <?php echo e($siteName); ?></title>
    <meta name="robots" content="noindex">
    <link rel="icon" type="image/png" sizes="32x32" href="img/logo/microvest-icon-32.png">
    <link rel="stylesheet" href="css/bootstrap.min.css">
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/microvest.css">
    <link rel="stylesheet" href="css/upgrade.css">
</head>
<body>
    <section class="mv-auth-wrap">
        <div class="container">
            <div class="mv-auth-card">
                <a class="mv-brand" href="index.html">
                    <img src="img/logo/microvest-logo.png" alt="Microvest Credit Limited" width="180" height="42">
                </a>
                <h1><?php echo e($heading); ?></h1>
                <p><?php echo e($copy); ?></p>
                <p class="mt-3 mb-0"><a href="tel:+255758003633">+255 758 003 633</a></p>
                <a href="index.html" class="theme-btn w-100 mt-4">Back to home</a>
            </div>
        </div>
    </section>
</body>
</html>
