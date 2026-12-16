import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TicIngresoComponent } from '../submodulos/_tic.ingreso.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { PersonaDetalleComponent } from '../submodulos/_personaDetalle.component';
import { PersonaNaturalComponent } from '../submodulos/_personaNatural.component';
import { PersonaDireccionComponent } from '../submodulos/_personaDireccion.component';
import { PersonaJuridicaComponent } from '../submodulos/_personaJuridica.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { TicIngresoJuridicoComponent } from '../submodulos/_tic.ingresojuridico.component';
import { TicDocAnexo } from '../submodulos/_tic.docAnexo.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TicInformacionGeneralComponent } from '../submodulos/_tic.informacionGeneral.component';
import { DocsCompresionPdfModule } from '@cima/modulos/documentos/util/docscompresionpdf/docsCompresionPdf.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { DocsCargaTransaccionModule } from '@cima/modulos/documentos/util/docscargatransaccion/docsCargaTransaccion.module';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';

@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, DocsTransaccionModule, TicDocAnexo, LovPersonasComponent, TicIngresoComponent, TicInformacionGeneralComponent, JasperModule,
    DocsCompresionPdfModule, PersonaDetalleComponent, PersonaDireccionComponent, TicIngresoJuridicoComponent, PersonaJuridicaComponent,
    PersonaNaturalComponent, DocsCargaTransaccionModule],

})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(TicIngresoComponent, { static: true })
  ingresoComponente: TicIngresoComponent;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;

  @ViewChild(TicDocAnexo, { static: true })
  ticDocAnexo: TicDocAnexo;

  @ViewChild(PersonaJuridicaComponent, { static: true })
  personaJuridicaComponent: PersonaJuridicaComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(PersonaDireccionComponent, { static: true })
  personaDireccionComponent: PersonaDireccionComponent;

  @ViewChild(TicIngresoJuridicoComponent, { static: true })
  ticIngresoJuridicoComponent: TicIngresoJuridicoComponent;



  @ViewChild('documento', { static: true })
  docsportransaccion: DocsCargaTransaccionComponent;



  @ViewChild('jasperanexo', { static: false })
  public jasper: JasperComponent;

  public opcionesClienteSocio: any[] = [{ label: 'SI', value: true }, { label: 'NO', value: false }];

  public esClienteSocio: boolean = true;

  private ltipoticketResp: any[] = [];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'INGRESOTICKET', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    this.mcampos.tipopersona = 'N'; // por defecto
    super.init(this.formFiltros);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = this.tran;
    this.componentedocs.esRequerido = false;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.mcampos.ticketid = null;
    this.mcampos.secuenciatramite = null;
    this.componentedocs.consultarDocumentos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // Consulta datos.

    const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

    const conPersonaJuridica = this.personaJuridicaComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaJuridicaComponent.alias, conPersonaJuridica);

    const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

    const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

  }

  private fijarFiltrosConsulta() {
    // this.ingresoComponente.fijarFiltrosConsulta(this.mcampos.ticketid);
    this.personaNaturalComponent.fijarFiltrosConsulta();
    this.personaJuridicaComponent.fijarFiltrosConsulta();
    this.personaDetalleComponent.fijarFiltrosConsulta();
    this.personaDireccionComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.ingresoComponente.postQuery(resp); // para llenar la data en registro
    this.personaNaturalComponent.postQuery(resp);
    this.personaJuridicaComponent.postQuery(resp);
    this.personaDetalleComponent.postQuery(resp);
    this.personaDireccionComponent.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    const { ccanalrecepcion, ctipotransaccion, cprioridad, descripcion } = this.ingresoComponente.registro;
    if (this.estaVacio(ccanalrecepcion) || this.estaVacio(ctipotransaccion) || this.estaVacio(cprioridad) || this.estaVacio(descripcion)) {
      return this.mostrarMensajeError('FALTA INGRESAR CAMPOS OBLIGATORIOS');
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    // this.rqMantenimiento.csolicitud = this.mcampos.ticketid;
    this.ingresoComponente.llenarDatosNoSocioNiCliente(this.esClienteSocio);

    if (this.esClienteSocio == true) {
      if (this.ingresoComponente.registro.tipodeticket === 'QA') {
        if (!this.estaVacio(this.ingresoComponente.registro.tipodepersona) && this.ingresoComponente.registro.tipodepersona === 'J') {
          if (this.estaVacio(this.personaJuridicaComponent.registro.cpersonarepresentantelegal)) {
            return this.mostrarMensajeError('LA PERSONA SELECCIONADA NO TIENE REGISTRADO UN REPRESENTANTE LEGAL');
          }
        }
      }

      if (this.estaVacio(this.personaDetalleComponent.registro.email) || this.estaVacio(this.personaDetalleComponent.registro.celular)) {
        return this.mostrarMensajeError('FALTA INGRESAR CAMPOS OBLIGATORIOS DEL CELULAR O CORREO ELECTRÓNICO DE LA PERSONA');
      } else {
        this.ingresoComponente.registro.email = this.personaDetalleComponent.registro.email;
        this.ingresoComponente.registro.celular = this.personaDetalleComponent.registro.celular;
      }
    } else {
      this.ingresoComponente.registro.esanonimo = 1;
      if (this.ingresoComponente.registro.tipodeticket === 'QA') {
        if (this.ingresoComponente.personalegalanonimo) {
          //informacion importante para el ticket
          this.ingresoComponente.registro.tipoidenticdetalle = 'R';
          this.ingresoComponente.registro.identificacion = this.ticIngresoJuridicoComponent.registro.cruc;
          this.ingresoComponente.registro.nombres = this.ticIngresoJuridicoComponent.registro.nombres;
          this.ingresoComponente.registro.apellidos = this.ticIngresoJuridicoComponent.registro.apellidopaterno + ' ' + this.ticIngresoJuridicoComponent.registro.apellidomaterno;
          this.ingresoComponente.registro.celular = this.ticIngresoJuridicoComponent.registro.celular;
          this.ingresoComponente.registro.tipodepersona = 'J';
        } else {
          this.ingresoComponente.registro.tipodepersona = 'N';
        }
      }
    }

    this.llenarDatosAdicionales();
    super.addMantenimientoPorAlias(this.ingresoComponente.alias, this.ingresoComponente.getMantenimiento(1));


    if (this.esClienteSocio == true) {
      super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
      super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
    } else {
      if (this.ingresoComponente.registro.tipodeticket === 'QA' && this.ingresoComponente.personalegalanonimo) {
        super.addMantenimientoPorAlias(this.ticIngresoJuridicoComponent.alias, this.ticIngresoJuridicoComponent.getMantenimiento(2));
      }
    }
    super.grabar({ baseurl: environment.ZIMA_CORE_API, multiplecommit: false });
  }

  validaGrabar() {
    return this.ingresoComponente.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]') && (this.esClienteSocio == true ? this.personaDetalleComponent.validaGrabar() : true);
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.ingresoComponente.postCommit(resp, this.getDtoMantenimiento(this.ingresoComponente.alias));
    this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.ingresoComponente.alias));
    this.personaDireccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));

    if (resp.cod == 'OK') {
      this.mcampos.ticketid = resp.ticketid;
      this.mcampos.secuenciatramite = resp.secuenciatramite;
      this.enviarDocumentoTicket(resp.secuenciatramite);

    }
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.tipopersona = reg.registro.tp;
      this.mcampos.cpersona = reg.registro.cpersona;

      this.ingresoComponente.registro.cpersona = reg.registro.cpersona;
      this.ingresoComponente.registro.tipodepersona = reg.registro.tp;
      this.ingresoComponente.registro.identificacion = reg.registro.identificacion;
      this.ingresoComponente.mcampos.nombre = reg.registro.nombre;

      this.personaNaturalComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDetalleComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaJuridicaComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.personaDireccionComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const conTipotick = super.crearConsulta('TticTipoTicket', 'Y', 't.nombre', {}, {}, {});
    conTipotick.cantidad = 100;
    this.addConsultaCatalogos('TIPOTICKET', conTipotick, this.ingresoComponente.ltipoticket, super.llenaListaCatalogo, 'pk');

    const conCanalRecepcion = super.crearConsulta('TticCanalRecepcion', 'Y', 't.nombre', {}, {}, {});
    conCanalRecepcion.cantidad = 100;
    this.addConsultaCatalogos('CANALRECEPCION', conCanalRecepcion, this.ingresoComponente.lcanalrecepcion, super.llenaListaCatalogo, 'pk');

    const conTipoTrans = super.crearConsulta('TticTipoTransaccion', 'Y', 't.nombre', {}, {});
    conTipoTrans.cantidad = 100;
    this.addConsultaCatalogos('TIPOTRANSACCION', conTipoTrans, this.ingresoComponente.ltipotransaccion, super.llenaListaCatalogo, 'pk');

    const consEstado = super.crearConsulta('TticEstado', 'Y', 't.nombre', {}, {});
    consEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consEstado, this.ingresoComponente.lestado, super.llenaListaCatalogo, 'pk');

    const consTipoResolucion = super.crearConsulta('TticTipoResolucion', 'Y', 't.nombre', {}, {}, {});
    consTipoResolucion.cantidad = 100;
    this.addConsultaCatalogos('TIPORESOLUCION', consTipoResolucion, this.ingresoComponente.ltiporesolucion, super.llenaListaCatalogo, 'pk');

    const consConcepto = super.crearConsulta('TticConcepto', 'Y', 't.cmodulo', {}, {});
    consConcepto.cantidad = 100;
    this.addConsultaCatalogos('CONCEPTO', consConcepto, this.ingresoComponente.lconcepto, super.llenaListaCatalogo, 'pk');

    const consPrioridad = super.crearConsulta('TticPrioridad', 'Y', 't.nombre', {}, {}, {});
    consPrioridad.cantidad = 100;
    this.addConsultaCatalogos('PRIORIDAD', consPrioridad, this.ingresoComponente.lprioridad, super.llenaListaCatalogo, 'pk');

    const consReclamo = super.crearConsulta('TticTipoReclamo', 'Y', 't.nombre', {}, {}, {});
    consReclamo.cantidad = 100;
    this.addConsultaCatalogos('TIPORECLAMO', consReclamo, this.ingresoComponente.ltiporeclamo, super.llenaListaCatalogo, 'pk');

    const consProdServ = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9460, activo: true });
    consProdServ.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTOSSERVICIOS', consProdServ, this.ingresoComponente.lproductosservicios, this.llenaListaCatalogo, 'pk.cdetalle');

    const consCatalogoAccion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9419, activo: true });
    consCatalogoAccion.cantidad = 100;
    this.addConsultaCatalogos('ACCIONES', consCatalogoAccion, this.ingresoComponente.lcatalogoAccion, this.llenaListaCatalogo, "pk.cdetalle");

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.CONCEPTO)) {
      this.ingresoComponente.lconceptoOrg = resp.CONCEPTO;
    }
    if (!this.estaVacio(resp.TIPORECLAMO)) {
      this.ingresoComponente.ltiporeclamoOrg = resp.TIPORECLAMO;
    }
  }

  consultarDocumento() {
    const consulta = super.crearConsulta('TgenDocumentoSecuencia', 'N', null, null, null, this.mfiltros);
    this.addConsulta(consulta);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = 12;
  }

  consultarAnexo() {

  }

  public descargarReporte(): void {

    this.jasper.nombreReporteJasper = '39/anexo_quejasyreclamos.jasper';
    this.jasper.nombreArchivo = 'ANEXO_RECLAMOS_Y_QUEJAS' + this.mcampos.secuenciatramite;

    if (this.esClienteSocio) { // N, J, NCS
      if (this.mcampos.tipopersona == 'N') {
        this.jasper.parametros.clientesocio = 'N';
      }
      if (this.mcampos.tipopersona == 'J') {
        this.jasper.parametros.clientesocio = 'J';
      }
    } else {
      this.jasper.parametros.clientesocio = 'NCS';
      this.mcampos.cpersona = null;
    }

    this.jasper.parametros.ticketid = this.mcampos.ticketid;
    this.jasper.parametros.secuenciatramite = this.mcampos.secuenciatramite;
    this.jasper.parametros.tipoticket = this.ingresoComponente.esReclamoQueja;
    this.jasper.parametros.cpersona = this.mcampos.cpersona;

    this.jasper.generaReporteCore();
  }


  enviarDocumentoTicket(secuenciatramite = null) {
    const metadataMantenimiento: any = new Object();
    metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
    metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
    metadataMantenimiento['cmodulo'] = this.mod;
    metadataMantenimiento['ctransaccion'] = 101;
    if (this.esClienteSocio) {
      metadataMantenimiento.clientesocio = this.mcampos.tipopersona;
      metadataMantenimiento.cpersona = this.mcampos.cpersona;
    } else {
      metadataMantenimiento.clientesocio = 'NCS';
      metadataMantenimiento.cpersona = null;
    }
    metadataMantenimiento.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    metadataMantenimiento.ticketid = this.mcampos.ticketid;
    metadataMantenimiento.secuenciatramite = secuenciatramite ? secuenciatramite : this.mcampos.secuenciatramite;
    metadataMantenimiento.tipoticket = this.ingresoComponente.esReclamoQueja;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        if (resp.cod != 'OK') {
          return;
        }
        this.ticDocAnexo.buscarDoc(this.mcampos.ticketid)
      }
    )
  }

  llenarDatosAdicionales() {
    if (this.esClienteSocio && this.ingresoComponente.registro.tipodeticket != 'QA') {
      this.ingresoComponente.registro.cpais = this.personaDireccionComponent.registro.cpais;
      this.ingresoComponente.registro.cpprovincia = this.personaDireccionComponent.registro.cpprovincia;
      this.ingresoComponente.registro.ccanton = this.personaDireccionComponent.registro.ccanton;
      this.ingresoComponente.registro.cciudad = this.personaDireccionComponent.registro.cciudad;
      this.ingresoComponente.registro.cparroquia = this.personaDireccionComponent.registro.cparroquia;
    }
  }

  optionSelect(event: any) {
    this.ingresoComponente.esReclamoQueja = null;
    this.ingresoComponente.personalegalanonimo = false;
    if (this.ltipoticketResp.length == 0) {
      this.ltipoticketResp = JSON.parse(JSON.stringify(this.ingresoComponente.ltipoticket));
    }
    if (!event.option.value) {
      this.ingresoComponente.ltipoticket = this.ltipoticketResp.filter(item => item.value != 'TP');
    } else {
      this.ingresoComponente.ltipoticket = this.ltipoticketResp;
    }
  }

}

