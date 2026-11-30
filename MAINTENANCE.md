# Maintenance

Jobs that come back on a schedule. Each one says when it's next due, what
breaks if it's missed, and how to do it. After doing one, write the next date
here. One-off work is in [DEBT.md](DEBT.md).

| Next due | Job |
| --- | --- |
| 2027-04-30 | [Apple's client secret](#apples-client-secret-every-six-months) |

## Apple's client secret (every six months)

- **Next due: 2027-04-30.** The current secret was made on 2026-11-03, and
  Apple lets one last six months at most. Leave a few days' margin.
- **If it's missed:** "Continue with Apple" on the website fails. The app's
  own Apple sign-in doesn't use the secret and keeps working.
- **How:**
  1. Open the generator on Supabase's Apple guide
     (supabase.com/docs/guides/auth/social-login/auth-apple), in Chrome or
     Firefox (not Safari). It needs:
     - the `AuthKey_….p8` (in the password manager, never the repo) and its
       Key ID;
     - the Team ID `R4SQ9339PH`;
     - the Services ID `com.slovko.app.web`.

     The secret is made in the browser.
  2. Paste it into Supabase → Authentication → Sign In / Providers → Apple →
     Secret Key, **in every Supabase project in use**. While the EU move
     ([MIGRATION.md](MIGRATION.md)) is under way, that's both the old
     `vjcabyqwiylgclxyjxkj` and the new `lmscciqhxwtfdyvymios`.
  3. Try "Continue with Apple" on slovko.eu in a private window.
  4. Write the new due date here: the day it was made, plus six months, minus
     a few days.
- **To read a secret's expiry date:** in Supabase, Reveal and copy it, then
  run this. It reads the clipboard and prints only the date:

  ```bash
  pbpaste | python3 -c 'import sys,json,base64,datetime as d; p=sys.stdin.read().strip().split(".")[1]; print("expires", d.datetime.fromtimestamp(json.loads(base64.urlsafe_b64decode(p+"="*(-len(p)%4)))["exp"], d.timezone.utc).date())'
  ```

- Setup and background: [MOBILE.md](MOBILE.md), *Setting up sign-in*, steps
  3 to 5.
