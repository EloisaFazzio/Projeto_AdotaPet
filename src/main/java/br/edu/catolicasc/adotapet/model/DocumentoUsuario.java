package br.edu.catolicasc.adotapet.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Anexos privados da etapa de avaliação; nunca exibidos em páginas públicas. */
@Entity
@Table(name="documento_usuario")
public class DocumentoUsuario {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false)
    @JoinColumn(name="usuario_id",nullable=false)
    private Usuario usuario;
    @Column(name="tipo",nullable=false,length=30)
    private String tipo;
    @Column(name="nome_arquivo",nullable=false,length=120)
    private String nomeArquivo;
    @Column(name="mime",nullable=false,length=30)
    private String mime;
    @JdbcTypeCode(SqlTypes.VARBINARY)
    @Column(name="conteudo",nullable=false,columnDefinition="bytea")
    private byte[] conteudo;
    @Column(name="criado_em",nullable=false)
    private LocalDateTime criadoEm=LocalDateTime.now();

    public Long getId(){return id;}
    public Usuario getUsuario(){return usuario;}
    public void setUsuario(Usuario v){usuario=v;}
    public String getTipo(){return tipo;}
    public void setTipo(String v){tipo=v;}
    public String getNomeArquivo(){return nomeArquivo;}
    public void setNomeArquivo(String v){nomeArquivo=v;}
    public String getMime(){return mime;}
    public void setMime(String v){mime=v;}
    public byte[] getConteudo(){return conteudo;}
    public void setConteudo(byte[] v){conteudo=v;}
    public LocalDateTime getCriadoEm(){return criadoEm;}
}
