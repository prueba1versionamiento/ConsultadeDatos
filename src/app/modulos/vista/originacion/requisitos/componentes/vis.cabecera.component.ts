import { PersonasRelacionComponent } from '../submodulos/personasRelacion/componentes/_personasRelacion.component';
import { FirmantesComponent } from '../submodulos/firmantes/componentes/_firmantes.component';
import { AcumulacionComponent } from '../submodulos/acumulacion/componentes/_acumulacion.component';
import { CondicionGiroComponent } from '../submodulos/condicionesgiro/componentes/_condicionesGiro.component';
import { SolicitudDatosComponent } from '../../ingreso/submodulos/solicituddatos/componentes/_solicitudDatos.component';

import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { VisSolicitudComponent } from '../submodulos/vis._solicitud.component';
import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PerfilTransaccionalComponent } from '../../ingreso/submodulos/perfiltransaccional/_perfilTransaccional.component';
import { BeneficiarioFinalComponent } from '../../ingreso/submodulos/beneficiariofinal/_beneficiarioFinal.component';
import { OrigenFondosComponent } from '../../ingreso/submodulos/origenfondos/_origenFondos.component';

@Component({
  selector: 'app-vis-cabecera',
  templateUrl: 'vis.cabecera.html',
  standalone: true,
  imports: [SharedModule, TramiteDatosComponent, FirmantesComponent, CondicionGiroComponent,
    AcumulacionComponent, SolicitudDatosComponent, PersonasRelacionComponent, VisSolicitudComponent, PerfilTransaccionalComponent, BeneficiarioFinalComponent, OrigenFondosComponent],
})
export class VisCabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(VisSolicitudComponent, { static: true })
  solicitudComponente: VisSolicitudComponent;

  @ViewChild(CondicionGiroComponent, { static: true })
  condicionGiroComponent: CondicionGiroComponent;

  @ViewChild(FirmantesComponent, { static: true })
  firmantesComponent: FirmantesComponent;

  @ViewChild(PersonasRelacionComponent, { static: true })
  personasRelacionComponent: PersonasRelacionComponent;

  @ViewChild(AcumulacionComponent, { static: true })
  acumulacionComponent: AcumulacionComponent;

  @ViewChild(SolicitudDatosComponent, { static: true })
  datos: SolicitudDatosComponent;

  @ViewChild(TramiteDatosComponent, { static: true })
  tramiteDatosComponent: TramiteDatosComponent;

  @ViewChild(PerfilTransaccionalComponent, { static: false })
  private perfilTransaccional: PerfilTransaccionalComponent;

  @ViewChild(BeneficiarioFinalComponent, { static: false })
  private beneficiarioFinal: BeneficiarioFinalComponent;

  @ViewChild(OrigenFondosComponent, { static: false })
  private origenFondos: OrigenFondosComponent;

  public tipopersonasolicitud = "N";

  public listaacumulacion: any = [];
  public lproductosNotificacion: any = [];
  public mostrarTabs: boolean = true;
  public essimulacion: boolean = false;

  public mostrarTabPerfil: boolean = true;
  public mostrarTabBeneficiario: boolean = true;
  public mostrarTabOrigenFondos: boolean = true;
  esDigitalizacionDeDocumentos: boolean = false;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'SOLICITUDVISTA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // this.componentebpm = this.bpmDatosComponent;
    // this.componentebpm.componenteprincipal = this.solicitudComponente;
    // this.componentebpm.esdocsporproducto = true;
    // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponente.alias;

    super.init(this.formFiltros, this.route);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponente);
    this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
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
    this.rqConsulta.csolicitud = this.mfiltros.pk;
    this.rqConsulta.CODIGOCONSULTA = 'VALIDAMAYOREDAD';
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const consultaSoli = this.solicitudComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponente.alias, consultaSoli);

    const consultaCondGiro = this.condicionGiroComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.condicionGiroComponent.alias, consultaCondGiro);

    const consultaAcumula = this.acumulacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.acumulacionComponent.alias, consultaAcumula);

    const consultaFirmante = this.firmantesComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.firmantesComponent.alias, consultaFirmante);

    const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

    const conDatos = this.datos.crearDtoConsulta();
    this.addConsultaPorAlias(this.datos.alias, conDatos);

    const conPerfil = this.perfilTransaccional.crearDtoConsulta();
    this.addConsultaPorAlias(this.perfilTransaccional.alias, conPerfil);

    const conOrigenF = this.origenFondos.crearDtoConsulta();
    this.addConsultaPorAlias(this.origenFondos.alias, conOrigenF);

    //ACTUALIZACION REQUERIMIENTO 21736
    if (this.validarTranImpresion()) {
      const mfiltroparametrosPaginaCMS = {};
      mfiltroparametrosPaginaCMS['pk.codigo'] = 'URL_PAGINA_CMS';
      const enlacePaginaCMS = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosPaginaCMS, null);
      this.addConsultaPorAlias('ENLACEPAGINACMS', enlacePaginaCMS);

      const mfiltroparametrosBancaVirtual = {};
      mfiltroparametrosBancaVirtual['pk.codigo'] = 'URL_PAGINA_BANCA_VIRTUAL';
      const consultaParamDiaMaximoFactura = super.crearConsulta('TvisParametros', 'N', 't.pk', mfiltroparametrosBancaVirtual, null);
      this.addConsultaPorAlias('ENLACEBANCAVIRTUAL', consultaParamDiaMaximoFactura);

      const mfiltroparametroCertificado = {
        ' t.pk=': this.mfiltros.pk,
        ' t.cpersona =': 'to.cpersona',
        ' to.ctipoproducto =': 'tv.pk.ctipoproducto',
        ' to.cproducto =': 'tv.pk.cproducto',
        ' tv.escertaportacion =': 'true'
      };
      const certificado = super.crearConsulta('TvisProducto tv , TvisOperacion to , TvisSolicitud ', 'Y', 't.pk', null, mfiltroparametroCertificado);
      this.addConsultaPorAlias('CERTIFICADO', certificado);

      const productos = super.crearConsulta('TvisProducto', 'Y', 't.nombre', null, null);
      productos.cantidad = 100;
      this.addConsultaPorAlias('PRODUCTOS', productos);
    }
  }

  private fijarFiltrosConsulta() {
    // El componente de BPM llena la variable mfiltros del componenteprincipal
    this.mcampos.csolicitud = this.mfiltros.pk;
    this.solicitudComponente.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.condicionGiroComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.acumulacionComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.firmantesComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);

    // this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    // this.personasRelacionComponent.fijarFiltrosConsulta();
    this.personasRelacionComponent.fijarFiltrosConsulta(this.mcampos.csolicitud);
    this.datos.mfiltros.pk = this.mcampos.csolicitud;
    this.datos.fijarFiltrosConsulta();

    this.perfilTransaccional.mfiltros.pk_csolicitud = this.mcampos.csolicitud;
    this.perfilTransaccional.fijarFiltrosConsulta();

    this.origenFondos.mfiltros.pk_csolicitud = this.mcampos.csolicitud;
    this.origenFondos.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponente.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.personasRelacionComponent.esmayoredad = resp.esmayordeedad;
    this.personasRelacionComponent.ntipodepersona = resp.TVISSOLICITUD.mdatos.ntipodepersona;
    this.tipopersonasolicitud = resp.TVISSOLICITUD.mdatos.ntipodepersona;
    this.personasRelacionComponent.mcampos.cpersona = resp.TVISSOLICITUD.cpersona
    this.solicitudComponente.postQuery(resp);
    this.condicionGiroComponent.postQuery(resp);
    this.acumulacionComponent.postQuery(resp);
    this.firmantesComponent.postQuery(resp);
    this.personasRelacionComponent.postQuery(resp);
    this.datos.postQuery(resp);
    this.perfilTransaccional.postQuery(resp);
    this.beneficiarioFinal.postQuery(resp);
    this.origenFondos.postQuery(resp);

    if (this.acumulacionComponent.lregistros.length > 0) {
      this.solicitudComponente.escuentaacumulacion = true;
    }

    if (!this.estaVacio(this.solicitudComponente.registro.pk)) {
      this.solicitudComponente.desabilita = true;

      // Llenar datos de producto para los documentos y consultar documentos
      this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponente);

    } else {
      this.solicitudComponente.desabilita = false;
    }
    this.solicitudComponente.verficarDatos();
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validar(false)) {
      return;
    }

    this.essimulacion = false;
    this.rqMantenimiento.ctransaccion = this.tran;

    if (this.solicitudComponente.registro.cpersona === undefined) {
      this.solicitudComponente.registro.cpersona = this.solicitudComponente.mcampos.cpersona;
    }

    if (!this.firmantesComponent.validarFirmates(this.solicitudComponente.mcampos.cpersona, this.condicionGiroComponent.registro.ctipoinstruccion)) {
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.condicionGiroComponent.alias, this.condicionGiroComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.firmantesComponent.alias, this.firmantesComponent.getMantenimiento(3));
    if (this.solicitudComponente.escuentaacumulacion) {
      super.addMantenimientoPorAlias(this.acumulacionComponent.alias, this.acumulacionComponent.getMantenimiento(4));
    }
    super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));
    // Para Tramite y documentos del tramite
    this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
    //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
    if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
      return;
    }
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  simular(): void {
    this.essimulacion = true;
    this.solicitudComponente.actualizar();
    this.condicionGiroComponent.actualizar();
    this.acumulacionComponent.actualizar();

    if (!this.validar(true)) {
      return;
    }
    this.rqMantenimiento.ctransaccion = this.tran; // Fija la transaccion original para aprobar la solicitud.

    if (this.solicitudComponente.registro.cpersona === undefined) {
      this.solicitudComponente.registro.cpersona = this.solicitudComponente.mcampos.cpersona;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    this.rqMantenimiento.essimulacion = this.essimulacion;

    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.condicionGiroComponent.alias, this.condicionGiroComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.acumulacionComponent.alias, this.acumulacionComponent.getMantenimiento(4));

    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  private validar(essimulacion: boolean) {
    // if (!this.solicitudComponente.validarform) {
    //   this.mostrarMensajeError('VALIDAR FORMULARIO');
    //   return false;
    // }
    if (this.solicitudComponente.validarformulario) {
      this.mostrarMensajeError('VALIDAR FORMULARIO');
      return false;
    }

    if (this.solicitudComponente.lregistros.length === 0) {
      this.mostrarMensajeError('INGRESE DATOS DE LA SOLICITUD');
      return false;
    }
    if (this.solicitudComponente.mcampos.cpersona === undefined) {
      this.mostrarMensajeError('INGRESE DATOS DEL TIUTULAR DE LA SOLICITUD');
      return false;
    }
    if (!essimulacion && this.firmantesComponent.lregistros.length === 0) {
      this.mostrarMensajeError('FIRMANTES REQUERIDOS');
      return false;
    }
    if (!essimulacion && this.personasRelacionComponent.obtenerBeneficiarios().length > 1) {
      this.mostrarMensajeError('BENEFICIARIO DEBE SER UNA SOLA PERSONA ');
      return false;
    }

    if (!this.estaVacio(this.acumulacionComponent.registro.mesespactados)) {
      if (this.acumulacionComponent.registro.mesespactados <= 1) {
        this.mostrarMensajeError('CUOTAS DEL AHORRO PROGRAMADO TIENE QUE SER MAYOR A 1');
        return false;
      }
      if (!this.estaVacio(this.solicitudComponente.mcampos.mincuotasacum) && this.acumulacionComponent.registro.mesespactados < this.solicitudComponente.mcampos.mincuotasacum) {
        this.mostrarMensajeError('CUOTAS DEL AHORRO PROGRAMADO NO PUEDE SER MENOR A: ' + this.solicitudComponente.mcampos.mincuotasacum);
        return false;
      }
    }
    //this.mostrarTabs = false;
    return true;
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.solicitudComponente.postCommitEntityBean(resp);
    this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
    if (resp.cod == "OK") {
      this.consultar();
      if (this.essimulacion && !this.estaVacio(resp.lcotasacum)) {
        this.solicitudComponente.vertabla = true;
        this.listaacumulacion = resp.lcotasacum;
      }


      if (this.validarFdigitalEnvioNotificacion()) {
        this.ejecutarEnvioNotificacion(resp);
        return;
      }

      this.tramiteDatosComponent.procesarPostCommit(resp);
    }
  }


  validarFdigitalEnvioNotificacion() {
    if (this.validarTranImpresion()) {
      let product = this.solicitudComponente.registro.cproducto + '-' + this.solicitudComponente.registro.ctipoproducto;
      const firmaDigital = this.solicitudComponente.registro.firmadigital ?? false;
      const producto = this.lproductosNotificacion.includes(product);
      const finalizo = !this.estaVacio(this.tramiteDatosComponent.bpmresultadotarea) && this.tramiteDatosComponent.bpmresultadotarea === "A";
      return firmaDigital && producto && finalizo;
    } else {
      return false;
    }
  }


  validarTranImpresion(): boolean {
    return this.tran === 402 && this.mod === 5;
  }


  //NEUVA IMPLEMENTACION DE MANEJO DE DOCUMENTOS
  ejecutarEnvioNotificacion(respOriginal: any): void {
    if (!('coperacion' in respOriginal)) {
      this.tramiteDatosComponent.procesarPostCommit(respOriginal);
      return;
    }

    const coperacion = respOriginal.coperacion;
    const rqMantenimiento: any = {};
    rqMantenimiento.CODMODULOORIGEN = this.mod;
    rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    rqMantenimiento.cmodulo = '5';
    rqMantenimiento.ctransaccion = '403';
    rqMantenimiento.coperacion = coperacion;
    rqMantenimiento.idtarea = this.tramiteDatosComponent.mfiltros.pk_ctarea;
    rqMantenimiento.tieneCertificado = this.solicitudComponente.tieneCertificado;
    rqMantenimiento.mostrarSolicitudConsejoAdmi = this.solicitudComponente.mostrarSolicitudConsejoAdmi;
    rqMantenimiento.nagencia = this.appService.dtoServicios.mradicacion.nagencia;

    this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API }).subscribe({
      next: (resp) => {
        this.tramiteDatosComponent.procesarPostCommit(respOriginal);
      },
      error: (error) => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.tramiteDatosComponent.procesarPostCommit(respOriginal);
      }
    });
  }



  consultarMayorEdad() {
    this.rqConsulta.CODIGOCONSULTA = 'VALIDAMAYOREDAD';

    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const cCondGir = super.crearConsulta('TvisTipoInstruccionGiro', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('CONDICIONGIRO', cCondGir, this.condicionGiroComponent.ltipocondiciongiro, super.llenaListaCatalogo, 'pk');

    const cTipoFir = super.crearConsulta('TvisTipoFirma', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('TIPOFIRMA', cTipoFir, this.firmantesComponent.ltipofirma, super.llenaListaCatalogo, 'pk');

    const mfiltrespParametros = {
      "pk_codigo": "in ('CPROD_ENVIO_REP_CORREO','CPROD_CUENTA_FIRMA')"
    };

    const consultaDigDocumentos = super.crearConsulta('TvisParametros', 'Y', 't.nombre', null, mfiltrespParametros, null);
    this.addConsultaCatalogos('TVISPARAMETROS', consultaDigDocumentos, null, null);

    const tipoTran = super.crearConsulta('TvisTipoTransaccion', 'Y', 't.nombre', { activo: true }, {});
    tipoTran.cantidad = 100;
    this.addConsultaCatalogos('TVISTIPOTRAN', tipoTran, null, null);

    const canalTran = super.crearConsulta('TvisCanalTransaccional', 'Y', 't.nombre', { activo: true }, {});
    canalTran.cantidad = 100;
    this.addConsultaCatalogos('TVISCANALTRAN', canalTran, null, null);

    const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
    consTipoVinc.cantidad = 100;
    this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, null, null);

    const origenf = super.crearConsulta('TvisOrigenFondos', 'Y', 't.nombre', { activo: true }, {});
    tipoTran.cantidad = 100;
    this.addConsultaCatalogos('TVISORIGENFONDOS', origenf, null, null);

    this.ejecutarConsultaCatalogos();
  }

  /**
   * Metodo que inyecta el valor de la variable digitalizar documentos
   * @param event Valor de la digitalizacion de documentos
   */
  obtenerDigitalizacion(event: any) {
    this.esDigitalizacionDeDocumentos = event;
  }


  postQueryCatalogos(resp) {
    let lparams = resp.TVISPARAMETROS;
    if (lparams) {
      lparams.forEach(item => {
        if (item.pk.codigo == 'CPROD_ENVIO_REP_CORREO') {
          this.lproductosNotificacion = item.texto.split(',')
        }

        if (item.pk.codigo == 'CPROD_CUENTA_FIRMA') {
          const [cproducto] = item.texto.split('-').map(Number);
          this.solicitudComponente.cproductoProgramado = cproducto;
          this.solicitudComponente.verficarDatos();
        }
      });
    }

    let ltipotran = resp.TVISTIPOTRAN;
    if (!this.estaVacio(ltipotran)) {
      this.perfilTransaccional.creasListaTipoTran(ltipotran);
    }

    let lcanaltran = resp.TVISCANALTRAN;
    if (!this.estaVacio(lcanaltran)) {
      this.perfilTransaccional.creasListaCanalTran(lcanaltran);
      this.perfilTransaccional.verificarLista();
    }

    let lorigenfondos = resp.TVISORIGENFONDOS;
    if (!this.estaVacio(lorigenfondos)) {
      this.origenFondos.creasListaOrigenFondos(lorigenfondos);
      this.origenFondos.verificarLista();
    }

    let ltipovincfamiliar = resp.TIPOVINFAMILIAR;
    if (!this.estaVacio(ltipovincfamiliar)) {
      this.beneficiarioFinal.ltipovinculacion = [{ label: '...', value: null }];

      ltipovincfamiliar.forEach(item => {
        this.beneficiarioFinal.ltipovinculacion.push({ label: item.nombre, value: item.pk });
      });
    }
  }

}
