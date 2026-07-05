import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

interface CodeOfConductScreenProps {
  navigation: any;
}

export const CodeOfConductScreen: React.FC<CodeOfConductScreenProps> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Code of Conduct
          </Text>

          <View style={styles.section}>
            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Our Commitment
              </Text>
              <Text style={styles.sectionText}>
                Baadi is committed to providing a safe, inclusive, and respectful environment for all users. We expect all members of our community to treat each other with dignity and respect.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Expected Behavior
              </Text>
              <View style={styles.list}>
                <Text style={styles.listItem}>
                  • Be respectful and considerate of others
                </Text>
                <Text style={styles.listItem}>
                  • Use welcoming and inclusive language
                </Text>
                <Text style={styles.listItem}>
                  • Accept constructive criticism gracefully
                </Text>
                <Text style={styles.listItem}>
                  • Focus on what is best for the community
                </Text>
                <Text style={styles.listItem}>
                  • Show empathy towards other community members
                </Text>
              </View>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Unacceptable Behavior
              </Text>
              <View style={styles.list}>
                <Text style={styles.listItem}>
                  • Harassment, discrimination, or bullying of any kind
                </Text>
                <Text style={styles.listItem}>
                  • Trolling, insulting, or derogatory comments
                </Text>
                <Text style={styles.listItem}>
                  • Sexual harassment or inappropriate advances
                </Text>
                <Text style={styles.listItem}>
                  • Sharing of personal information without consent
                </Text>
                <Text style={styles.listItem}>
                  • Spamming or posting irrelevant content
                </Text>
                <Text style={styles.listItem}>
                  • Any conduct that could be considered inappropriate in a professional setting
                </Text>
              </View>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Reporting Violations
              </Text>
              <Text style={styles.sectionText}>
                If you witness or experience behavior that violates this Code of Conduct, please report it to our support team immediately. All reports will be reviewed and appropriate action will be taken.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Consequences
              </Text>
              <Text style={styles.sectionText}>
                Violations of this Code of Conduct may result in warnings, temporary suspensions, or permanent bans from the platform, depending on the severity of the violation.
              </Text>
            </View>

            <View style={styles.sectionItem}>
              <Text style={styles.sectionTitle}>
                Contact Information
              </Text>
              <Text style={styles.sectionText}>
                For questions about this Code of Conduct or to report violations, please contact us at support@baadi.com.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => navigation.navigate('VerifyEmail')}
          >
            <Text style={styles.acceptButtonText}>
              I Agree - Continue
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
  list: {
    marginTop: 8,
  },
  listItem: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    marginBottom: 8,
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
