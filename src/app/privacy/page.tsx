export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-semibold mb-6">Privacy Policy</h1>

      <p className="text-sm text-gray-500 mb-8">
        Last updated: 2026-02-02
      </p>

      <section className="space-y-6 text-gray-800 leading-relaxed">
        <div>
          <h2 className="text-xl font-semibold mb-2">
            1. Information We Collect
          </h2>
          <p>
            We collect the following information only when a business owner
            chooses to sign in:
          </p>
          <ul className="list-disc pl-6 mt-2">
            <li>Basic Google account information (such as name and email)</li>
            <li>
              Google Business Profile data that belongs only to the authenticated
              user, including business name and location information
            </li>
          </ul>
          <p className="mt-2">
            We do not access or collect data from businesses that do not belong
            to the authenticated user.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            2. How We Use Information
          </h2>
          <p>
            The collected information is used solely to verify business
            ownership and to display the user’s own business information inside
            the application for local price comparison purposes.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            3. Data Sharing
          </h2>
          <p>
            We do not sell, rent, or share user data with third parties. Google
            Business Profile data is used only within the application.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            4. Data Storage and Security
          </h2>
          <p>
            Authentication data is stored securely and used only for the
            duration required to provide the service.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            5. User Control and Data Deletion
          </h2>
          <p>
            Users may request deletion of their data at any time by contacting
            us at:
          </p>
          <p className="mt-2 font-medium">
             karanarikan46@hotmail.com
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            6. Changes to This Policy
          </h2>
          <p>
            This Privacy Policy may be updated from time to time. Any changes
            will be reflected on this page.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">
            7. Contact
          </h2>
          <p>
            If you have any questions regarding this Privacy Policy, please
            contact us at:
          </p>
          <p className="mt-2 font-medium">
            karanarikan46@hotmail.com
          </p>
        </div>
      </section>
    </main>
  );
}
