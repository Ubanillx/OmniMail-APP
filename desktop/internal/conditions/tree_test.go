package conditions

import (
	"strings"
	"testing"
	"time"

	"omnimail/internal/mailproto"
)

func TestSharedMailConditions(t *testing.T) {
	p := &mailproto.ParsedEmail{
		Sender:  mailproto.EmailAddress{Name: "客户", Email: "BUYER@vendor.test"},
		To:      []mailproto.EmailAddress{{Email: "sales@team.test"}},
		Cc:      []mailproto.EmailAddress{{Email: "orders@team.test"}},
		Subject: "RFQ 123", BodyText: "能否确认交期", RawHeaders: "Content-Language: zh-CN",
		Attachments: []mailproto.ParsedAttachment{{Filename: "logo.png", Ext: "png", IsInline: true}, {Filename: "清单.pdf", Ext: ".PDF", RemoteSize: 1024}},
	}
	nodes := []Condition{
		{Mode: "OR", Children: []Condition{{Field: "subject", Operator: "regex", Value: `^rfq [0-9]+$`}, {Field: "sender_email", Value: "other@vendor.test"}}},
		{Mode: "OR", Negate: true, Children: []Condition{{Field: "subject", Operator: "contains_any", Value: "作废，撤单"}, {Field: "recipient", Operator: "in", Value: "other@team.test; agent@team.test"}}},
		{Field: "sender_domain", Value: "@vendor.test"}, {Field: "attachment_ext", Operator: "in", Value: ".pdf，doc"},
		{Field: "attachment_count", Operator: "equals", Value: "01"}, {Field: "attachment_size", Operator: "gte", Value: "1024"},
		{Field: "has_attachment", Operator: "contains"}, {Field: "recipient", Operator: "not_in", Value: "test@team.test, buyer@vendor.test"},
		{Field: "language", Value: "zh"}, {Field: "when", Operator: "equals", Value: "business"},
	}
	if err := Validate(nodes, "AND", true); err != nil {
		t.Fatal(err)
	}
	values, err := Mail(nil, "a", p, nodes, time.Date(2026, 12, 18, 9, 0, 0, 0, time.Local))
	if err != nil || !Match(nodes, "AND", values) {
		t.Fatal(err, values)
	}
	for _, n := range []Condition{
		{Field: "has_attachment", Value: "0"}, {Field: "attachment_ext", Value: ".png"},
		{Field: "sender_domain", Value: "test"}, {Field: "sender_email", Value: "er@vendor.test"},
		{Field: "recipient", Operator: "not_in", Value: "agent@team.test,orders@team.test"},
	} {
		if Match([]Condition{n}, "AND", values) {
			t.Errorf("意外命中 %+v", n)
		}
	}
	values.Set("subject", "RFQ 123 作废")
	values.Set("sender_email", "other@vendor.test")
	if Match(nodes, "AND", values) {
		t.Fatal("排除项被其他条件覆盖")
	}
}

func TestValidationRejectsIncompleteAndOutOfScope(t *testing.T) {
	bad := []Condition{
		{Mode: "OR"}, {Mode: "AND", Field: "subject", Children: []Condition{{Field: "body", Value: "hi"}}},
		{Field: "body", Operator: "regex", Value: "["}, {Field: "body", Operator: "regex", Value: strings.Repeat("x", 513)},
		{Field: "recipient", Operator: "in", Value: "；，，"}, {Field: "hour", Value: "24"},
		{Field: "weekday", Value: "7"}, {Field: "has_attachment", Value: "no"},
		{Field: "sender_email", Operator: "in", Value: "first@example.test,bad"},
		{Field: "sender_domain", Value: "name@domain.test"}, {Field: "body", Operator: "gt", Value: "foo"},
		{Field: "starred", Value: "true"}, {Field: "rule", Value: "id"}, {Field: "unknown", Value: "1"},
	}
	deep := Condition{Field: "subject", Value: "ok"}
	for range 5 {
		deep = Condition{Mode: "OR", Children: []Condition{deep}}
	}
	for _, node := range append(bad, deep) {
		if Validate([]Condition{node}, "AND", true) == nil {
			t.Errorf("接受了无效条件 %+v", node)
		}
	}
}

func TestMailFlagsAndOfficeHours(t *testing.T) {
	vals := Values{}
	vals.Attachments(nil)
	if !Match([]Condition{{Field: "has_attachment", Value: "false"}}, "AND", vals) {
		t.Fatal("缺失无附件标记")
	}
	for hour, want := range map[int]string{8: "off_hours", 9: "business", 17: "business", 18: "off_hours"} {
		vals.Time(time.Date(2026, 12, 18, hour, 0, 0, 0, time.Local))
		if vals.First("when") != want {
			t.Fatal(hour, vals)
		}
	}
	vals.Time(time.Date(2026, 12, 19, 12, 0, 0, 0, time.Local))
	if vals.First("when") != "weekend" {
		t.Fatal(vals)
	}
}
