import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SelectItem } from 'primeng/api';
import { CarOperacionCustodioComponent } from '../submodulos/car._operacionCustodio.component';
import { GarOperacionCustodioComponent } from '../submodulos/gar._operacionCustodio.component';
import { LovOperacionCustodioComponent } from '@cima/modulos/custodio/lov/operacion/componentes/lov.operacionCustodio.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
@Component({
  selector: 'app-entrega-documento-cliente',
  templateUrl: 'entregaDocumentoCliente.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, JasperModule, LovOperacionCustodioComponent, CarOperacionCustodioComponent, GarOperacionCustodioComponent, DocsTramitesModule],
})
export class EntregaDocumentoClienteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioUsuario', { static: true }) formularioUsuario: NgForm;

  @ViewChild(LovOperCarteraComponent, { static: false })
  lovOperacion: LovOperCarteraComponent;

  @ViewChild(LovOperacionCustodioComponent, { static: false })
  private lovCusOperacion: LovOperacionCustodioComponent;

  @ViewChild(CarOperacionCustodioComponent, { static: true })
  carOperacionCustodio: CarOperacionCustodioComponent;

  @ViewChild(GarOperacionCustodioComponent, { static: true })
  garOperacionCustodio: GarOperacionCustodioComponent;

  @ViewChild("actaentregapagare", { static: false })
  public jasperpagare: JasperComponent;

  @ViewChild('actaentregapagare', { static: false })
  public actaEntregaPagare: DocsTramitesComponent;

  @ViewChild('actaentregagarantias', { static: false })
  public actaEntregaGarantias: DocsTramitesComponent;

  public ltipodocumentos: SelectItem[] = [{ label: '...', value: null }];

  private csucursalDocumento: any = 0;

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }, { label: 'CÉDULA', value: 'C' }, { label: 'PASAPORTE', value: 'E' }];

  cdocumentoCarteraActaEntregaPagare: number = 16;
  cdocumentoCarteraActaEntregaGarantia: number = 17;
  escartera: boolean = true;
  mostrarActa: boolean = false;
  soloLectura: boolean = false;
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusDocumento', 'TCUSDOCUMENTO', true, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formularioUsuario);
  }

  ngAfterViewInit() {
    if (this.tran === 176) {
      this.lovOperacion.mfiltrosesp = {
        't.pk ': ` in (select dn.pk.cdocumento from TcusDocumentoNoCentralizado dn where dn.cestatus is null and dn.pk.ctipodocumento = 'PG')`,
        't.csucursal = ': this.appService.dtoServicios.mradicacion.csucursal,
        't.cagencia = ': this.appService.dtoServicios.mradicacion.cagencia
      };
    }

    if (this.tran === 1024) {
      this.lovOperacion.mfiltrosigual.cestatus = 'CAN';
    }
    this.consultarCatalogos();
  }

  crearNuevo() {
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.tran === 176) {
      this.crearDtoConsultaPagareCancelados();
    } else {
      this.crearDtoConsulta();
    }
    if (this.tran === 171 || this.tran === 175) {
      this.crearDtoConsultaDocumento();
    }
    super.consultar();
  }

  public crearDtoConsultaPagareCancelados() {

    let mfiltroesp = {
      't.pk.cdocumento =': `'${this.lovOperacion.mcampos.coperacioncartera}'`
    }
    const consulta = super.crearConsulta('TcusDocumentoNoCentralizado', 'N', '', null, mfiltroesp);
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    this.addConsultaPorAlias('OPERACIONCANCELADASINCENTRALIZAR', consulta);
  }

  public crearDtoConsultaDocumento() {
    const mfiltrodoc = {
      't.idrelacionado =': `'${this.mfiltrosigual.pk_cdocumento}'`,
      't.csecuenciaparam =': this.tran === 171 ? 181 : 182
    };
    const consulta = super.crearConsulta('TdocTipoRegistro', 'N', '', null, mfiltrodoc);
    this.addConsultaPorAlias('DOCREGISTRO', consulta);
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    if (this.tran === 171 || this.tran === 175) {
      this.agregarEstado();
    }
    const consulta = super.crearConsulta(this.entityBean, 'N', 'cpersona', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcusTipoDocumento', 'nombre', 'ndocumento', 'i.pk=t.pk.ctipodocumento');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.cantidad = 1;
    this.addConsultaPorAlias(this.alias, consulta);

    if (this.tran == 171 || this.tran == 1024) {
      const conCarOperacionCustodio = this.carOperacionCustodio.crearDtoConsulta();
      this.addConsultaPorAlias(this.carOperacionCustodio.alias, conCarOperacionCustodio);
    } else {
      const conGarOperacionCustodio = this.garOperacionCustodio.crearDtoConsulta();
      this.addConsultaPorAlias(this.garOperacionCustodio.alias, conGarOperacionCustodio);
    }

  }
  private fijarFiltrosConsulta() {
    if (this.tran !== 1024) {
      this.mfiltros.cestatus = 'RDS';
    }
    if (this.tran == 171 || this.tran == 1024) {
      this.carOperacionCustodio.mfiltrosigual.pk_ctipodocumento = this.mfiltrosigual.pk_ctipodocumento;
    } else {
      this.garOperacionCustodio.mfiltrosigual.pk_ctipodocumento = this.mfiltrosigual.pk_ctipodocumento;
    }
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.csucursalDocumento = 0;
    if (this.tran === 176) {
      if (this.estaVacio(resp.OPERACIONCANCELADASINCENTRALIZAR)) {
        this.mostrarMensajeError("EL DOCUMENTO NO EXISTE O YA FUE ENTREGADO AL SOCIO/CLIENTE.");
      } else {
        this.csucursalDocumento = resp.OPERACIONCANCELADASINCENTRALIZAR.csucursal;
        if (this.validarSucursalDocumento()) {
          this.mcampos.coperacion = resp.OPERACIONCANCELADASINCENTRALIZAR.pk.cdocumento;
          this.mcampos.nsucursal = resp.OPERACIONCANCELADASINCENTRALIZAR.mdatos.nsucursal;
        }
      }
    } else {
      if (resp.cod == 'OK') {
        if (this.estaVacio(resp.TCUSDOCUMENTO)) {
          this.mostrarActa = false;
          return this.mostrarMensajeError("EL DOCUMENTO NO EXISTE O YA FUE ENTREGADO AL SOCIO/CLIENTE.");
        }
      }
      if (this.tran === 171 || this.tran === 175) {
        if (this.tran === 171) {
          this.carOperacionCustodio.postQuery(resp);
        } else {
          this.garOperacionCustodio.postQuery(resp);
        }
        if (resp.TCUSDOCUMENTO.cestatus === "ENS") {
          this.mostrarActa = true;
          this.fijarDatos(resp);
        }
      } else if (this.tran == 1024) {
        if (resp.TCUSDOCUMENTO.cestatus === "ENS") {
          return this.mostrarMensajeError("EL DOCUMENTO YA FUE ENTREGADO AL SOCIO/CLIENTE.");
        }
        this.carOperacionCustodio.postQuery(resp);
      } else {
        this.garOperacionCustodio.postQuery(resp);
      }
    }
    super.postQueryEntityBean(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.mod === 7 && (this.tran === 175 || this.tran === 171)) {
      if (this.estaVacio(this.rqMantenimiento.tipoidenticlientereceptor) || this.estaVacio(this.rqMantenimiento.identiclientereceptor) || this.estaVacio(this.rqMantenimiento.nombreclientereceptor)) {
        return this.mostrarMensajeError('COMPLETAR LA INFORMACIÓN REQUERIDA.');
      }
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.rqMantenimiento.coperacion = this.tran !== 176 ? this.mfiltrosigual.pk_cdocumento : this.mcampos.coperacion;
    if (this.tran === 176) {
      this.formvalidado = true;
      if (this.validarSucursalDocumento()) {
        this.rqMantenimiento.ctipodocumento = 'PG';
        if (this.estaVacio(this.mcampos.obsentregacliente)) {
          this.mostrarMensajeError("POR FAVOR INGRESE UNA OBSERVACIÓN");
          return;
        } else {
          this.rqMantenimiento.observacionentregacliente = this.mcampos.obsentregacliente;
        }
      } else {
        return;
      }
    } else {
      if (this.tran == 171) {
        this.carOperacionCustodio.registro.docentregacliente = true;
      } else if (this.tran == 1024) {
        this.carOperacionCustodio.registro.docentregacliente = true;
        this.rqMantenimiento.cpersonaclientereceptor = this.mcampos.cpersona;
      } else {
        this.garOperacionCustodio.registro.docentregacliente = true;
      }

      this.selectRegistro(this.registro);
      this.actualizar();
      super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
      if (this.tran == 171 || this.tran == 1024) {
        this.carOperacionCustodio.selectRegistro(this.carOperacionCustodio.registro);
        this.carOperacionCustodio.actualizar();
        super.addMantenimientoPorAlias(this.carOperacionCustodio.alias, this.carOperacionCustodio.getMantenimiento(2));
      } else {
        this.garOperacionCustodio.selectRegistro(this.garOperacionCustodio.registro);
        this.garOperacionCustodio.actualizar();
        super.addMantenimientoPorAlias(this.garOperacionCustodio.alias, this.garOperacionCustodio.getMantenimiento(2));
      }
    }

    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      if (this.tran === 171 || this.tran === 175) {
        this.mostrarActa = true;
        this.fijarDatos(resp);
      }
    }
  }

  /**
     * La consulta se ejecuta en lov de operaciones cartera.
     */
  public manejarDatosLovOperacionCartera(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }

    if (this.tran == 1024) {

      if (resp.TCAROPERACION[0].n_estatus !== "CANCELADA") {
        this.mostrarMensajeError(`LA OPERACIÓN NO SE ENCUENTRA EN ESTADO CANCELADO`);
        return;

      }
      this.mfiltrosigual.cusuariofuncrecepta = this.appService.dtoServicios.mradicacion.cusuario;
    }

    this.mfiltrosigual.pk_cdocumento = resp.OPERACION[0].coperacion;
    this.carOperacionCustodio.mfiltrosigual.pk_coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.mcampos.npersona = resp.OPERACION[0].n_persona;
    this.rqMantenimiento.monto = resp.TCAROPERACION[0].monto;
    this.rqMantenimiento.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
    this.mcampos.identificacion = resp.OPERACION[0].identificacion;

    this.consultar();
  }

  /**Muestra lov de operaciones */
  mostrarLovOperacionCartera(): void {
    this.mfiltrosigual.pk_ctipodocumento = 'PG';
    if (this.tran === 171) {
      this.mfiltrosesp.cestatus = 'in (\'RDS\',\'ENS\')';
      this.limpiarCampos();
    }
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operaciones. */
  fijarLovOperacionCarteraSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.pk_cdocumento = reg.registro.coperacion;
      this.carOperacionCustodio.mfiltrosigual.pk_coperacion = reg.registro.coperacion;
      this.mcampos.cpersona = reg.registro.mcampos.cpersona;
      this.mcampos.npersona = reg.registro.mcampos.npersona;
      this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
      this.mcampos.identificacion = reg.registro.mcampos.identificacion;
      this.rqMantenimiento.monto = reg.registro.montooriginal;
      this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
      this.mcampos.csolicitud = reg.registro.csolicitud;

      if (this.tran == 1024) {
        this.mfiltrosigual.cusuariofuncrecepta = this.appService.dtoServicios.mradicacion.cusuario;
      }
      this.consultar();
    }
  }

  /**Retorno de lov de operacion de cartera. */
  fijarLovDocumentoSelec(reg: any): void {
    this.mcampos.coperacion = reg.registro.pk.cdocumento;
    this.mfiltrosigual.pk_cdocumento = reg.registro.pk.cdocumento;
    this.rqMantenimiento.ctipodocumento = reg.registro.pk.ctipodocumento;
    this.garOperacionCustodio.mfiltrosigual.pk_coperacion = reg.registro.pk.cdocumento;
    this.lovCusOperacion.mfiltros.cestatus = 'RDS';

    if (this.tran === 175 && this.mod === 7) {
      this.mcampos.tipoidentificacion = this.lovCusOperacion.mcampos.tipoidentificacion;
      this.mcampos.identificacion = this.lovCusOperacion.mcampos.identificacion;
      this.mcampos.npersona = this.lovCusOperacion.mcampos.npersona;
      this.mcampos.cpersona = this.lovCusOperacion.mcampos.cpersona;
      this.soloLectura = false;
    }

    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfilesp = (this.tran == 174 || this.tran === 175) ? { pk: `not in('PG')` } : null;
    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', null, mfilesp, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const mfiltrop = { 'pk.codigo': 'PORCENTAJE_COMPRESION_PDF' };
    const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
    this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any): void {
    if (resp.PORCENCOMPRESION) {
      this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
    }
  }

  descargarReporte(): void {
    if (this.tran === 176) {
      this.jasperpagare.nombreReporteJasper = '43/actaentregapagarecanceladosincentralizar.jasper';
      this.jasperpagare.nombreArchivo = `ACTA_ENTREGA_PAGARE_${this.mcampos.coperacion}`;
      this.jasperpagare.parametros.coperacion = this.mcampos.coperacion;
    } else {
      if (this.tran === 175 && this.mod === 7) {
        this.jasperpagare.nombreReporteJasper = '43/actaentregagarantias.jasper';
        this.jasperpagare.nombreArchivo = `ACTA_ENTREGA_GARANTIA_${this.registro.pk.ctipodocumento}_${this.registro.pk.cdocumento}`;
      } else {
        this.jasperpagare.nombreReporteJasper = '43/actaentregapagare.jasper';
        this.jasperpagare.nombreArchivo = `ACTA_ENTREGA_PAGARE_${this.registro.pk.ctipodocumento}_${this.registro.pk.cdocumento}`;
      }
      this.jasperpagare.parametros.cdocumento = this.registro.pk.cdocumento;
      this.jasperpagare.parametros.ctipodocumento = this.registro.pk.ctipodocumento;

    }
    this.jasperpagare.generaReporteCore();
  }

  validarSucursalDocumento(): Boolean {
    if (this.csucursalDocumento === this.appService.dtoServicios.mradicacion.csucursal) {
      return true;
    } else {
      this.mostrarMensajeError(`LA OPERACIÓN NO PERTENECE A LA SUCURSAL ${this.appService.dtoServicios.mradicacion.nsucursal}, NO SE PODRÁ REALIZAR LA ENTREGA.`);
      return false;
    }
  }


  public verificaDatos() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      this.mcampos.mismodepositante = false;
      return;
    }

    if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
      this.rqMantenimiento.tipoidenticlientereceptor = this.mcampos.tipoidentificacion;
      this.rqMantenimiento.identiclientereceptor = this.mcampos.identificacion;
      this.rqMantenimiento.nombreclientereceptor = this.mcampos.npersona;
      this.rqMantenimiento.cpersonaclientereceptor = this.mcampos.cpersona;
    } else {
      this.rqMantenimiento.tipoidenticlientereceptor = 'C';
      this.rqMantenimiento.identiclientereceptor = null;
      this.rqMantenimiento.nombreclientereceptor = null;
      this.rqMantenimiento.cpersonaclientereceptor = null;
    }
  }

  verificarEspaciosNombre(value: string): void {
    const trimmedValue = value.trim();
    this.rqMantenimiento.nombreclientereceptor = trimmedValue;
  }


  controlEspacio(event: KeyboardEvent) {
    if (event.key === ' ') {
      event.preventDefault();
    }
  }

  private configurarActaEntrega(componente: DocsTramitesComponent, nombreReporteJasper: string, prefijoNombreArchivo: string): void {
    componente.mcampos.coperacion = String(this.registro.pk.cdocumento);
    componente.mcampos.idrelacionado = String(this.registro.pk.cdocumento);
    componente.jasperDocs.nombreReporteJasper = nombreReporteJasper;
    componente.jasperDocs.nombreArchivo = `${prefijoNombreArchivo}_${this.registro.pk.ctipodocumento}_${this.registro.pk.cdocumento}`;
    componente.jasperDocs.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    componente.jasperDocs.parametros.coperacion = this.registro.pk.cdocumento;
    componente.jasperDocs.parametros.cpersona = this.mcampos.cpersona + '|long';
    componente.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    componente.jasperDocs.parametros.cdocumento = this.registro.pk.cdocumento;
    componente.jasperDocs.parametros.ctipodocumento = this.registro.pk.ctipodocumento;
    componente.mcampos.rutas = this.inicializarRutas();
  }

  descargarActaEntregaPagare(event: any): void {
    this.configurarActaEntrega(this.actaEntregaPagare, '43/actaentregapagare.jasper', 'ACTA_ENTREGA_PAGARE');
    if (event === true) {
      this.actaEntregaPagare.jasperDocs.generaReporteCore();
      this.soloLectura = true;
    }
  }

  descargarActaEntregaGarantias(event: any): void {
    this.configurarActaEntrega(this.actaEntregaGarantias, '43/actaentregagarantias.jasper', 'ACTA_ENTREGA_GARANTIA');
    if (event === true) {
      this.actaEntregaGarantias.jasperDocs.generaReporteCore();
      this.soloLectura = true;
    }
  }

  inicializarRutas(): any {
    return {
      anio: String(this.anioactual),
      mes: String(this.mesactual),
      dia: String(this.diaactual),
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(this.mcampos.identificacion),
      solicitud: String(this.mcampos.csolicitud),
      coperacion: String(this.mfiltrosigual.pk_cdocumento)
    };
  }

  public limpiarCampos(): void {
    this.mcampos.mismodepositante = null;
    this.rqMantenimiento.tipoidenticlientereceptor = null;
    this.rqMantenimiento.identiclientereceptor = null;
    this.rqMantenimiento.nombreclientereceptor = null;
    this.registro.pk.cdocumento = null;
    this.mcampos.coperacion = null;
    this.registro.mdatos.nsucursal = null;
    this.mcampos.nsucursal = null;
    this.registro.obsentregacliente = null;
    this.mcampos.obsentregacliente = null;
    this.mostrarActa = false;
    this.soloLectura = false;
  }

  private fijarDatos(resp: any): void {
    if (!this.estaVacio(resp.TCUSDOCUMENTO.identclientereceptor)) {
      this.rqMantenimiento.tipoidenticlientereceptor = resp.TCUSDOCUMENTO.tipoidenticlientereceptor;
      this.rqMantenimiento.identiclientereceptor = resp.TCUSDOCUMENTO.identclientereceptor;
      this.rqMantenimiento.nombreclientereceptor = resp.TCUSDOCUMENTO.nombreclientereceptor;
      this.mcampos.mismodepositante = false;
    } else if (!this.estaVacio(resp.TCUSDOCUMENTO.cpersonaclientereceptor)) {
      this.rqMantenimiento.tipoidenticlientereceptor = this.mcampos.tipoidentificacion;
      this.rqMantenimiento.identiclientereceptor = this.mcampos.identificacion
      this.rqMantenimiento.nombreclientereceptor = this.mcampos.npersona
      this.mcampos.mismodepositante = true;
    }
    this.soloLectura = true;
  }

  agregarEstado() {
    if (this.tran === 175) {
      this.mfiltros.pk_ctipodocumento = this.rqMantenimiento.ctipodocumento;
    }
    if (this.tran === 171) {
      this.mfiltrosigual.pk_ctipodocumento = 'PG';
    }
    this.mfiltrosesp.cestatus = 'in (\'RDS\',\'ENS\')';
  }
}
