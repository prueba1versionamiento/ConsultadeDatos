import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-docs-panel',
  templateUrl: 'docsPanelDocumentos.html',
  standalone: false
})
export class DocsPanelDocumentosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lCamposTipoDocumento = [];

  public ldocTipoRegistroProceso = [];

  public lAlfrescoDocumentosProceso = [];

  public lAlfrescoDocuments = [];

  public lAlfrescoDocumentosEncontrados = [];

  public documentoactual: DocumentoAlfresco;

  public docactualbusqueda: DocumentoAlfresco;

  public mostrarDocsProceso = false;

  public mostrarDialogoVisor = false;

  public mostrarDialogoBusqueda = false;

  public esmodal = true;

  public esdocsporproducto = false;

  public mfiltrosgestor = {};

  public tdocregseleccionado: any;

  public pdfSrc: any;

  public page = 1;

  public rotacion = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocTipoRegistro', 'TDOCTIPOREGISTRO', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }


  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.lregistros == null || this.lregistros.length <= 0) {
      this.cargarTiposDocumetosRegistroParam();
    }
    this.cargarTiposDocumetosPorProceso();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.lAlfrescoDocuments = [];
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    const ldoctiporegistroprocesados = resp[this.alias + 'ldoctiporegistroprocesados'];
    // Actualiza la informacion de registros de tipo TdocTipoRegistro que se completo en el backend
    if (ldoctiporegistroprocesados != null && ldoctiporegistroprocesados.length > 0) {
      for (const i in ldoctiporegistroprocesados) {
        if (ldoctiporegistroprocesados.hasOwnProperty(i)) {
          const itemreg = ldoctiporegistroprocesados[i];
          this.registro = this.clone(itemreg);
          // actualiza registros con los procesados
          const lregistrosaux = [...this.lregistros];
          if (this.registro.esnuevo && !this.existe(this.registro)) {
            lregistrosaux.push(this.registro);
          } else {
            let indicereemplazo = null;
            for (const idx in lregistrosaux) {
              if (lregistrosaux.hasOwnProperty(idx)) {
                const item = lregistrosaux[idx];
                if (item.idreg === this.registro.idreg) {
                  indicereemplazo = idx;
                  break;
                }
              }
            }
            if (indicereemplazo != null) {
              lregistrosaux[indicereemplazo] = this.registro;
            }
          }
          this.lregistros = lregistrosaux;
        }
      }
    }
    // Primero se cambia los registros originales en el paso anterior antes de hacer el poscommit
    this.postCommitEntityBean(resp, this.componenteprincipal.getDtoMantenimiento(this.alias));


    const lalfrescodocsnew = [];
    const lalfrescodocstoupload = resp[this.alias + 'lalfrescodocsuploaded'];
    if (lalfrescodocstoupload != null && lalfrescodocstoupload.length > 0) {
      for (const i in this.lAlfrescoDocuments) {
        if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
          const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
          let contiene = false;
          for (const j in lalfrescodocstoupload) {
            if (lalfrescodocstoupload.hasOwnProperty(j)) {
              const docresp: DocumentoAlfresco = lalfrescodocstoupload[j];
              if (doc.cdocumento === docresp.cdocumento) {
                contiene = true;
                const newdoc = Object.assign(doc, docresp);
                lalfrescodocsnew.push(newdoc);
                break;
              }
            }
          }
          if (!contiene) {
            lalfrescodocsnew.push(doc);
          }
        }
      }
      this.lAlfrescoDocuments = lalfrescodocsnew;
    }
  }


  private cargarTiposDocumetosRegistroParam() {
    const cmoduloproducto = this.mfiltros.cmoduloproducto;
    const cproducto = this.mfiltros.cproducto;
    const ctipoproducto = this.mfiltros.ctipoproducto;

    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '36';
    rqConsulta.ctransaccion = '50';
    rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
    rqConsulta.cmoduloproducto = cmoduloproducto;
    rqConsulta.cproducto = cproducto;
    rqConsulta.ctipoproducto = ctipoproducto;

    // Para consultar documentos de registros existentes en el beanprincipal
    this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
    rqConsulta['registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.registro : null;
    //

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          resp.TDOCTIPOREGISTRO = resp.DOCUMENTOSREGISTROPARAM;
          this.postQuery(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  private cargarTiposDocumetosPorProceso() {
    const idflujo = this.idflujo;
    if (this.estaVacio(idflujo)) {
      return;
    }

    this.ldocTipoRegistroProceso = [];
    this.lAlfrescoDocumentosProceso = [];

    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '36';
    rqConsulta.ctransaccion = '50';
    rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
    rqConsulta.accion = 'documentosPorProceso';
    rqConsulta.idinstanciaproceso = idflujo;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.ldocTipoRegistroProceso = resp.TDOCTIPOREGISTROPROCESO;
          this.lAlfrescoDocumentosProceso = resp.DOCSALFRESCOPROCESO;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public listenerUpload(event, tdocreg) {
    const file = event.files[0];

    let doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(tdocreg);
    if (doc == null && !this.estaVacio(tdocreg.xpathdocumento)) {
      // doc = this.api.findOneByXPathLocation(tdocreg.xpathdocumento);
      doc = new DocumentoAlfresco(file.name, this.appService.dtoServicios.mradicacion.cusuario);
      doc.xPathLocation = tdocreg.xpathdocumento;
      doc.cdocumento = tdocreg.pk;
      doc.csecuenciaparam = tdocreg.csecuenciaparam;
      doc.idrelacionado = tdocreg.idrelacionado;
      this.lAlfrescoDocuments.push(doc);
    }
    else if (doc == null) {
      doc = new DocumentoAlfresco(file.name, this.appService.dtoServicios.mradicacion.cusuario);
      doc.esnuevo = true;
      doc.cdocumento = tdocreg.pk;
      doc.csecuenciaparam = tdocreg.csecuenciaparam;
      doc.idrelacionado = tdocreg.idrelacionado;
      this.lAlfrescoDocuments.push(doc);
    }

    if (tdocreg.esnuevo == null || !tdocreg.esnuevo) {
      tdocreg.actualizar = true;
    }

    doc.nombre = file.name;
    this.nombreArchivoGeneral = file.name;
    doc.addCampo('fileextension', file.name.substr(file.name.lastIndexOf('.') + 1));

    const fReaderBase64 = new FileReader();
    fReaderBase64.addEventListener('loadend', (eventend) => { doc.archivobytes = eventend.srcElement['result'].split('base64,')[1]; });
    fReaderBase64.readAsDataURL(file);

    doc.actualizadatos = true;
    this.mostrarMensajeSuccess('DOCUMENTO CARGADO');
  }

  public inicio() {
    this.rotacion = 0;
  }

  public next() {
    this.rotacion = this.rotacion + 90;
    if (this.rotacion === 360) {
      this.rotacion = 0;
    }
  }

  public previous() {
    if (this.rotacion === -360) {
      this.rotacion = 0;
    }
    this.rotacion = this.rotacion - 90;
  }

  public base64ToArrayBuffer(base64) {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
  }

  public precommitDocumentos(rqMantenimiento: any): boolean {
    this.acumularmensajes = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        const doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(item);
        if (this.estaVacio(item.xpathdocumento)) {
          if (item.esobligatorio != null && item.esobligatorio && doc == null ||
            doc != null && (doc.actualizadatos == null || !doc.actualizadatos) && this.estaVacio(doc.xPathLocation)) {
            this.mostrarMensajeError('ARCHIVO DE DOCUMENTO REQUERIDO: ' + item.mdatos['ntipodocumento']);
            return false;
          }
          if (item.requiereverificacion != null && item.requiereverificacion && (item.estaverificado == null || !item.estaverificado)) {
            this.mostrarMensajeError('SE REQUIERE LA VERIFICACIÓN DEL DOCUMENTO: ' + item.mdatos['ntipodocumento']);
            return false;
          }
        }
      }
    }
    const lalfrescodocstoupload = [];
    for (const i in this.lAlfrescoDocuments) {
      if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
        const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
        if (doc.actualizadatos != null && doc.actualizadatos) {
          lalfrescodocstoupload.push(doc);
        }
      }
    }
    this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
    rqMantenimiento[this.alias + 'registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.lregistros[0] : null;
    rqMantenimiento[this.alias + 'lalfrescodocstouploadng'] = lalfrescodocstoupload;
    rqMantenimiento[this.alias + 'DOCSALIASREGISTRO'] = this.componenteprincipal.alias;

    return true;
  }

  public visualizarDocumento(tdocreg: any) {
    const doc = this.buscarDocumentoAlfresco(tdocreg);
    if (this.estaVacio(tdocreg.xpathdocumento)) {
      if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
        this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
        return;
      }
      if (doc != null && doc.archivobytes != null) {
        this.pdfSrc = this.base64ToArrayBuffer(doc.archivobytes);
        this.mostrarDialogoVisor = true;
        return;
      }
      this.mostrarMensajeError('DOCUMENTO NO SUBIDO');
      return;
    }
    this.downloadDocumentByXPathLocation(tdocreg, doc, true);
  }

  public visualizarDocumentoProceso(tdocreg: any) {
    const doc = this.buscarDocumentoAlfrescoProceso(tdocreg);
    if (this.estaVacio(tdocreg.xpathdocumento)) {
      if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
        this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
        return;
      }
      if (doc != null && doc.archivobytes != null) {
        this.pdfSrc = this.base64ToArrayBuffer(doc.archivobytes);
        this.mostrarDialogoVisor = true;
        return;
      }
      this.mostrarMensajeError('DOCUMENTO NO SUBIDO');
      return;
    }
    this.downloadDocumentByXPathLocation(tdocreg, doc, true, true);
  }

  public descargarDocumento(tdocreg: any) {
    const doc = this.buscarDocumentoAlfresco(tdocreg);
    if (doc != null && doc.archivobytes != null) {
      this.descargarBytes(doc.archivobytes, null, doc.nombre);
      return;
    }
    this.downloadDocumentByXPathLocation(tdocreg, doc, false);
  }

  public descargarDocumentoProceso(tdocreg: any) {
    const doc = this.buscarDocumentoAlfrescoProceso(tdocreg);
    if (doc != null && doc.archivobytes != null) {
      this.descargarBytes(doc.archivobytes, null, doc.nombre);
      return;
    }
    this.downloadDocumentByXPathLocation(tdocreg, doc, false, true);
  }

  public downloadDocumentByXPathLocation(tdocreg: any, doc: DocumentoAlfresco, esvisor: boolean, esdocproceso = false) {
    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '36';
    rqConsulta.ctransaccion = '50';
    rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
    rqConsulta.accion = 'downloadDocumentByXPathLocation';
    rqConsulta.xPathLocation = tdocreg.xpathdocumento;

    if (doc == null) {
      rqConsulta.descargadocalfresco = true;
    }
    if (esvisor) {
      rqConsulta.convertir = true;
    }

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          if (resp.documentoalfresco != null) {
            doc = new DocumentoAlfresco('', '');
            doc = Object.assign(doc, resp.documentoalfresco);
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            if (!esdocproceso) {
              this.lAlfrescoDocuments.push(doc);
            }
          }
          if (resp.documentodescargado != null) {
            if (esvisor) {
              if (doc.nombre.lastIndexOf('.pdf') >= 0 || resp.convertido) {
                if (esdocproceso) {
                  doc.archivobytes = resp.documentodescargado;
                }
                this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                this.mostrarDialogoVisor = true;
              } else {
                if (doc.nombre.lastIndexOf('.pdf') < 0) {
                  this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                  return;
                }
              }
            } else {
              this.descargarBytes(resp.documentodescargado, null, doc.nombre);
            }
          } else {
            this.mostrarMensajeInfo('DOCUMENTO AUN NO DISPONIBLE EN EL GESTOR DOCUMENTAL');
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public abrirDialogoBusquedaGestor(tdocreg: any) {
    if (this.tdocregseleccionado != null && this.tdocregseleccionado.pk === tdocreg.pk) {
      this.mostrarDialogoBusqueda = true;
    } else {
      this.tdocregseleccionado = tdocreg;
      this.lAlfrescoDocumentosEncontrados = [];
      this.mfiltrosgestor = {};
      this.findCamposTipoDocumento();
    }
  }

  public findCamposTipoDocumento() {
    this.lCamposTipoDocumento = [];
    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '36';
    rqConsulta.ctransaccion = '50';
    rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
    rqConsulta.accion = 'findCamposTipoDocumento';
    rqConsulta.csecuenciaparam = this.tdocregseleccionado.csecuenciaparam;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lCamposTipoDocumento = resp.lcampostipodocumento;
          this.mostrarDialogoBusqueda = true;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public findDocumentosGestor() {
    if (this.estaVacio(this.mfiltrosgestor)) {
      this.mostrarMensajeError('ES REQUERIDO AL MENOS UN FILTRO DE BÚSQUEDA');
      return;
    }
    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '36';
    rqConsulta.ctransaccion = '50';
    rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
    rqConsulta.accion = 'findDocumentosGestor';
    rqConsulta.alfctipodocumento = this.tdocregseleccionado.mdatos.alfctipodocumento;
    rqConsulta.mfiltrosgestor = this.mfiltrosgestor;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lAlfrescoDocumentosEncontrados = resp.ldocumentosencontrados;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  seleccionaDocumentoGestor(evento: any) {
    this.docactualbusqueda = evento.data;
    this.tdocregseleccionado.xpathdocumento = evento.data.xPathLocation;
    const doc = this.buscarDocumentoAlfresco(this.tdocregseleccionado);
    if (doc != null) {
      // Object.assign(doc, this.docactualbusqueda);
      doc.esnuevo = false;
      doc.xPathLocation = this.tdocregseleccionado.xpathdocumento;
    }
    if (this.tdocregseleccionado.esnuevo == null || !this.tdocregseleccionado.esnuevo) {
      this.tdocregseleccionado.actualizar = true;
    }
    this.mostrarDialogoBusqueda = false;
  }

  public presentarBotonVisor(tdocreg: any): boolean {
    const doc = this.buscarDocumentoAlfresco(tdocreg);
    if (tdocreg.xpathdocumento != null || doc != null || (doc != null && doc.archivobytes != null)) {
      return true;
    }
    return false;
  }

  public buscarDocumentoAlfresco(tdocreg: any): DocumentoAlfresco {
    for (const i in this.lAlfrescoDocuments) {
      if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
        const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
        if (doc.cdocumento === tdocreg.pk) {
          return doc;
        }
      }
    }
    return null;
  }

  public buscarDocumentoAlfrescoProceso(tdocreg: any): DocumentoAlfresco {
    for (const i in this.lAlfrescoDocumentosProceso) {
      if (this.lAlfrescoDocumentosProceso.hasOwnProperty(i)) {
        const doc: DocumentoAlfresco = this.lAlfrescoDocumentosProceso[i];
        if (doc.cdocumento === tdocreg.pk) {
          return doc;
        }
      }
    }
    return null;
  }

}
