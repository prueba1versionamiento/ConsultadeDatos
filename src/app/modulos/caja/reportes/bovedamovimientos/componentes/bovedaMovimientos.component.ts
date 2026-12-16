import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from "../../../../documentos/util/docstransaccion/docsTransaccion.module";

@Component({
  selector: 'app-boveda-mov',
  templateUrl: 'bovedaMovimientos.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent, DocsTransaccionModule]
})
export class BovedaMovimientosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('repboveda', { static: false })
  public repboveda: JasperComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public nsucursal: string;
  public nagencia: any;
  public totalN: number;
  public espromeringreso = true;
  public consumirS3 = false;
  public ocultarfinicio = false;
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public esDocumentoS3 = false;
  public esCargaDeArchivo = false;
  public idRelacion = "";
  public firmar: boolean = false;
  public mostarAgencias: boolean = true;

  constructor(router: Router, appService: AppService) {
    // la tabla TcajBovedaDenominacion, se crea al crear la boveda por sucursal en la transaccion 4-100
    super(router, appService, 'TcajBovedaDenominaHistoria', 'BOVEDACONSHIST', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
    this.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.obtenerTransaccionActual();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
  }

  cBovedaParaFiltro(): string {
    this.mcampos.csucursal = this.estaVacio(this.mcampos.csucursal) ? this.appService.dtoServicios.mradicacion.csucursal : this.mcampos.csucursal;
    const filtro = 'BOV-' + (this.mcampos.csucursal);
    return filtro;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cboveda, t.pk.cdenominacion', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    consulta.addFiltroEspecial(this.fechaToInteger(this.mcampos.finicio) + ' between fvigencia and pk_fcaducidad ', '');
    consulta.addFiltro('pk.cboveda', this.cBovedaParaFiltro());
    consulta.addSubquery('TgenMoneda', 'nombre', 'nombreMoneda', 'i.pk = t.pk.cmoneda');
    consulta.addSubqueryPorSentencia('select td.nombre from TcajTipoDenominacion td, TcajDenominacion d where td.pk = d.ctipodenominacion and d.pk.cdenominacion = t.pk.cdenominacion', 'ndenominacion');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    // this.mfiltros.pk_fcaducidad = this.fechaToInteger(this.mcampos.finicio);
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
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
    // super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      this.consultarDocumentosS3(this.mfiltros.ffin);
    }
  }

  public cambiarAgencia(event: any) {
    // this.consultar();
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 500;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  descargarReporte(): void {
    this.repboveda.nombreReporteJasper = '4/boveda_movimientos.jasper';
    this.repboveda.nombreArchivo = 'BODEDA_MOVIMIENTOS_' + this.cBovedaParaFiltro();

    // Agregar parametros
    this.repboveda.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.repboveda.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.setearFechaFin();

    this.repboveda.parametros.csucursalrep = this.mcampos.csucursal;

    this.repboveda.parametros.fcontablehist = this.fechaToInteger(this.mcampos.finicio);
    this.repboveda.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
    this.repboveda.parametros.cpersonaoperativo = this.appService.dtoServicios.mradicacion['cp'] + '|long';
    this.repboveda.parametros.nombrerol = this.appService.nrol;

    if (!this.estaVacio(this.mfiltros.cusuario)) {
      this.repboveda.parametros.cusuarioconsulta = this.mfiltros.cusuario;
    } else {
      this.repboveda.parametros.cusuarioconsulta = this.appService.dtoServicios.mradicacion.cusuario;
    }

    if (!this.estaVacio(this.mcampos.cventanillaext)) {
      this.repboveda.parametros.cventanillaext = this.mcampos.cventanillaext;//
    } else {
      this.repboveda.parametros.cventanillaext = this.appService.dtoServicios.mradicacion['cvent'];
    }

    this.repboveda.generaReporteCoreObservable().subscribe({
      next: (data) => {
        if (this.consumirS3 && this.repboveda.formatoexportar === "pdf") {
          this.subirDocumentoS3();
        }
      },
      error: (error) => {
      },
      complete: () => {
      }
    });
  }

  mostrarLovUsuarios(): void {
    if (this.tran == 659 || this.tran == 900) {
      this.lovusuarios.mostrarSucursal = false;
      this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.lovusuarios.consultar();
    this.lovusuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.cventanillaext = reg.registro.mdatos.cventanillaext;//
    }
    this.consultarDocumentosS3(this.mfiltros.ffin);
  }

  private setearFechaFin(): void {
    if (this.tran === 900) {
      this.repboveda.parametros.finicio = this.fechaToInteger(this.mfiltros.ffin);
      this.repboveda.parametros.firmar = this.firmar;
    }
  }

  private obtenerTransaccionActual(): void {
    if (this.tran === 900) {
      this.consumirS3 = true;
      this.ocultarfinicio = true;
      this.firmar = true;
    }

    if (this.tran === 659) {
      this.mostarAgencias = false;
    }
    if (this.tran === 900) {
      this.mostarAgencias = false;
    }
  }

  public moveDate(fechaFin: Date): void {
    if (this.estaVacio(this.mfiltros.cusuario)) {
      return;
    }
    this.consultarDocumentosS3(fechaFin);
  }

  private consultarDocumentosS3(fechaFin: Date): void {
    if (this.estaVacio(this.mfiltros.cusuario)) {
      this.esDocumentoS3 = false;
      return;
    }
    if (!this.consumirS3) {
      return;
    }
    const fbuscar = this.fechaToInteger(fechaFin);
    this.llenarInformacionComponenteDocs(fbuscar);
    this.componentedocs.cargarTiposDocumetosRegistroParamObservable().subscribe({
      next: (data) => {
        this.verificarExistenciaS3();
      },
      error: (error) => {
      },
      complete: () => {
      }
    });
  }

  private llenarInformacionComponenteDocs(fechaBuscar: number): void {
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = this.mod;
    this.componentedocs.ctransacciondocs = this.tran;
    this.generarIdRelacion(fechaBuscar);
    // const idRelacion = this.mcampos.csucursal + "-" + this.appService.dtoServicios.mradicacion['cp'] + "-" + fechaBuscar;
    this.componentedocs.valoridrelacionado = this.idRelacion;
  }

  private verificarExistenciaS3(): void {
    if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
      this.esDocumentoS3 = true;
      this.componentedocs.esRequerido = false;
    } else { //no esta subido al S3
      this.esDocumentoS3 = false;
    }
  }

  private subirDocumentoS3(): void {
    const fechaSeleccionadaInteger = this.fechaToInteger(this.mfiltros.ffin);
    // const idRelacion = this.mcampos.csucursal + "-" + this.appService.dtoServicios.mradicacion['cp'] + "-" + fechaSeleccionadaInteger;
    this.generarIdRelacion(fechaSeleccionadaInteger);
    this.componentedocs.valoridrelacionado = this.idRelacion;
    this.esCargaDeArchivo = true;
    this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
    this.rqMantenimiento.mdatos.bytesPdf = this.repboveda.bytesPdf;
    super.grabar();
  }

  public generarIdRelacion(fechaBuscar: number): void {
    let cusuario = "";
    let id = "";
    if (!this.estaVacio(this.mfiltros.cusuario)) {
      cusuario = this.mfiltros.cusuario;
    }
    id = cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
    this.idRelacion = id;
  }

}
