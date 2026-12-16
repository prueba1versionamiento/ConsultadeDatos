import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
  selector: 'app-lic-fondo',
  templateUrl: 'licitudFondoCanal.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, DocsTransaccionModule]
})
export class LicitudFondoCanalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  public ldatos: SelectItem[] = [{ label: '...', value: null }];
  public cSucursalLicitud: Number;
  public cUsuarioResponsable: String;
  public cPersonaResponsable: Number;
  public tieneDocumentoS3 = false;
  public idDocumentoS3: String;
  public lAlfrescoDocuments = [];
  public pdfSrc: any;
  public mostrarDialogoVisor = false;
  public tdocregdatos: any;
  public fechaReporteLicitudActualizado: Number;
  public fechaReporteLicitudActualizado_v2: Number;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'LICITUDFONDO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.definirParametrosDocumento();
    this.consultarCatalogosInit();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!super.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.mfiltros.pk_cpersona !== undefined) {
      this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
    }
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
    this.registro = registro;
    this.cSucursalLicitud = this.registro.csucursal;
    this.consultarCatalogos();
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.fdesde)) {
      super.mostrarMensajeError('FECHA DESDE REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      super.mostrarMensajeError('FECHA HASTA REQUERIDA');
      return;
    }

    this.rqConsulta.CODIGOCONSULTA = 'LICITUD_FONDOS_CANALES';
    this.rqConsulta.cpersona = this.mfiltros.pk_cpersona;
    this.rqConsulta.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.rqConsulta.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    super.consultar();
  }

  public crearDtoConsulta(): void {
    this.fijarFiltrosConsulta();
  }

  private fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.LICITUDCANALES != undefined && resp.LICITUDCANALES.length == 0) {
      this.mostrarMensajeError("LA PERSONA NO POSEE LICITUD DE FONDOS EN LAS FECHAS ESTABLECIDAS");
    }
    this.lregistros = resp.LICITUDCANALES;
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.npersona = reg.registro.nombre;
    }
  }

  consultarCatalogosInit(): any {
    this.encerarConsultaCatalogos();
    const valorParametro = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION' };
    const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParametro);
    this.addConsultaCatalogos('FECHAREPORTESLICITUD', consultaParamFecha, null, null);

    const valorParam = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION_V2' };
    const consultaParamFecha_v2 = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParam);
    this.addConsultaCatalogos('FECHAREPORTESLICITUD_V2', consultaParamFecha_v2, null, null);
    this.ejecutarConsultaCatalogos();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosMetodo: any = {
      "t.pk.cpersona =": "ts.cpersona ",
      "t.ccargo = ": 6,
      "t.carea = ": 36,
      "t.esvinculante = ": 1,
      "t.activo = ": 1,
      "t.ffincargo ": "is null",
      "ts.csucursal = ": this.cSucursalLicitud
    }
    const consResponsableAg = super.crearConsulta('TsegUsuarioDetalle ts, TthuEmpleadoCargo', 'Y', '', null, mfiltrosMetodo);
    consResponsableAg.addSubquery('TsegUsuarioDetalle', 'pk.cusuario', 'cusuario', 'i.cpersona = t.pk.cpersona and i.estatuscusuariocdetalle not in (\'ELIM\')');
    consResponsableAg.cantidad = 1;

    this.addConsultaCatalogos('RESPONSABLEAGENCIA', consResponsableAg, this.ldatos, super.llenaListaCatalogo);
    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.RESPONSABLEAGENCIA)) {
      this.cUsuarioResponsable = resp.RESPONSABLEAGENCIA[0].mdatos.cusuario;
      this.cPersonaResponsable = resp.RESPONSABLEAGENCIA[0].pk.cpersona;
      this.descargarReporte();
    }
    if (resp.FECHAREPORTESLICITUD) {
      this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
    }
    if (resp.FECHAREPORTESLICITUD_V2) {
      this.fechaReporteLicitudActualizado_v2 = resp.FECHAREPORTESLICITUD_V2?.numero;
    }
  }

  public descargarReporte(): void {
    // Agregar parametros
    this.jasper.parametros.csolicitud = this.registro.numerolicitud.toString();
    this.jasper.parametros.cusuariofirma = this.cUsuarioResponsable;
    this.jasper.parametros.cpersona = this.registro.cpersona.toString();
    this.jasper.parametros.csucursalorigen = this.registro.csucursal.toString();
    this.jasper.parametros.coperacion = this.registro.numerolicitud.toString();
    this.jasper.parametros.ccompania = this.registro.ccompania.toString();
    this.jasper.parametros.efectivo = this.registro.efectivo.toString();
    this.jasper.parametros.cheque = this.registro.cheque.toString();
    this.jasper.parametros.destinoFondos = this.registro.fondosdestino.toString();
    this.jasper.parametros.origenFondos = this.registro.origenfondos.toString();
    this.jasper.parametros.identipersonatran = this.registro.identificacionpersonatran ?? '';
    this.jasper.parametros.nombrepersonatran = this.registro.nombrepersonatran ?? '';
    this.jasper.parametros.responsableagencia = this.cPersonaResponsable;
    this.jasper.parametros.fechaemision = this.registro.fregistro;
    this.jasper.parametros.sucursalemision = this.registro.nsucursal;
    this.jasper.parametros.secdocumento = Number(this.registro.secuenciadocumentolicitud ?? 0);
    this.jasper.nombreArchivo = 'Licitud Fondos-' + this.mcampos.identificacion;
    let fechaRegistro = this.registro.fregistro;

    if (this.registro.csistemaexterno === "DM") { //Daquimovil
      if (fechaRegistro < this.fechaReporteLicitudActualizado) {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente_daquimovil.jasper';
      } else if (fechaRegistro < this.fechaReporteLicitudActualizado_v2) {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente_daquimovil_v2.jasper';
      } else {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente_daquimovil_v3.jasper';
      }
      this.jasper.parametros.cusuariodm = this.registro.cusuario;
      this.jasper.generaReporteCore();
    } else {
      if (fechaRegistro < this.fechaReporteLicitudActualizado) {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente.jasper';
      } else if (fechaRegistro < this.fechaReporteLicitudActualizado_v2) {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente_v2.jasper';
      } else {
        this.jasper.nombreReporteJasper = '5/licitudfondopendiente_v3.jasper';
      }

      this.jasper.generaReporteCoreObservable().subscribe({
        next: (data) => {
          if (this.jasper.formatoexportar === "pdf") {
            this.subirDocumentoS3();
            setTimeout(() => this.consultar(), 1000);
          }
        },
        error: (error) => {
        },
        complete: () => {
        }
      });
    }
  }

  definirParametrosDocumento() {
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.mensajeNotFoundResults = "";
    this.componentedocs.cmodulodocs = 5;
    this.componentedocs.ctransacciondocs = 1211;
  }

  public generarIdRelacion(resp: any): void {
    this.idDocumentoS3 = resp.identificacion + resp.fregistro + resp.numerosecuencia;
    this.componentedocs.valoridrelacionado = this.idDocumentoS3;
  }

  private subirDocumentoS3(): void {
    this.generarIdRelacion(this.registro);

    if (this.estaVacio(this.registro.mdatos)) {
      this.registro.mdatos = {};
    }
    this.rqMantenimiento.mdatos.numerolicitud = this.registro.numerosecuencia;
    this.rqMantenimiento.mdatos.cpersona = this.mfiltros.pk_cpersona;
    this.rqMantenimiento.cpersona = this.mfiltros.pk_cpersona;
    this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
    this.rqMantenimiento.valoridrelacionado = this.idDocumentoS3;
    this.rqMantenimiento.esCargaDeArchivo = true;
    this.componentedocs.valoridrelacionado = this.idDocumentoS3;
    super.grabar();
  }

  public descargarDocumento(reg: any) {
    this.registro = reg;
    this.consultarDocumentoS3(reg, true);
  }

  public visualizarDocumento(reg: any) {
    this.registro = reg;
    this.consultarDocumentoS3(reg, false);
  }

  consultarDocumentoS3(reg: any, descargarDoc: boolean) {
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTADATOSDOCUMENTO';
    this.rqConsulta.cdocumento = reg.cDocumento;
    this.appService.dtoServicios.ejecutarConsultaRest(this.rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod == 'OK' && !this.estaVacio(resp.tdocreg)) {
            this.tdocregdatos = resp.tdocreg;
            this.generarIdRelacion(this.registro);
            if (descargarDoc) {
              this.componentedocs.descargarDocumento(this.tdocregdatos);
            } else {
              this.componentedocs.visualizarDocumento(this.tdocregdatos);
            }
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }
}
