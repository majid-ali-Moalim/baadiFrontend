import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

interface UserPolicyScreenProps {
  navigation: any;
}

export const UserPolicyScreen: React.FC<UserPolicyScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>
            User Policy
          </Text>

          <View style={styles.section}>
            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                1. Acceptance of Terms
              </Text>
              <Text style={styles.sectionText}>
                By using Baadi, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this application.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                2. User Accounts
              </Text>
              <Text style={styles.sectionText}>
                You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                3. Privacy and Data Protection
              </Text>
              <Text style={styles.sectionText}>
                We are committed to protecting your privacy. Your personal information will be collected, used, and disclosed in accordance with our Privacy Policy. We implement appropriate security measures to protect your data.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                4. Content Guidelines
              </Text>
              <Text style={styles.sectionText}>
                Users must not post content that is illegal, harmful, threatening, abusive, defamatory, or otherwise objectionable. We reserve the right to remove content that violates these guidelines.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                5. Intellectual Property
              </Text>
              <Text style={styles.sectionText}>
                All content, features, and functionality of Baadi are owned by us and are protected by copyright, trademark, and other intellectual property laws.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                6. Limitation of Liability
              </Text>
              <Text style={styles.sectionText}>
                Baadi is provided "as is" without warranties of any kind. We shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the application.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                7. Termination
              </Text>
              <Text style={styles.sectionText}>
                We reserve the right to terminate or suspend your account at any time for violation of these terms or for any other reason at our sole discretion.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => navigation.navigate('CodeOfConduct')}
          >
            <Text style={styles.acceptButtonText}>
              I Accept - Continue
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 64,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionItem: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  acceptButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 18,
    fontWeight: '700',
  },
});
