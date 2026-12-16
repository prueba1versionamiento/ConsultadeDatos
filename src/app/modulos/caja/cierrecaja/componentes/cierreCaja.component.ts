import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from "../../../documentos/util/docstransaccion/docsTransaccion.module";


@Component({
  selector: 'app-cierre-caja',
  templateUrl: 'cierreCaja.html',
  standalone: true,
  imports: [SharedModule, JasperModule, DocsTransaccionModule]
})
export class CierreCajaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public ldenominaciones = [];
  public lmonedas: SelectItem[] = [{ label: '...', value: null }];
  tCajCierre: any;

  lmovingresos: any = [];
  lmovegresos: any = [];
  totalDenomina = 0.0;
  totIngreso = 0.0;
  totEgreso = 0.0;
  totCaja = 0.0;
  totFaltante = null;
  totSobrante = null;
  mostrartrans = true;
  mostrardenomina = false;
  horainicio = "";
  horafin = "";

  public mostrarjasper = false;
  public mostrarbotoncomentario = false;
  public mostrarjasperarqueo = false;
  listaCheques = [];

  private reporteimpreso = false;

  comentario;
  usuarioArqueo;
  passWordArqueo;
  pkCajaArqueo;

  cargo = '';
  nombreope = '';

  public consumirS3 = false;
  public esDocumentoS3 = false;
  public esCargaDeArchivo = false;
  public firmar: boolean = false;
  public reemitirDocumento: boolean = true;
  public mostrarPdf: boolean = true;
  public mantenimientoDocumentos: boolean = false;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'MOVIMIENTOS_CUADRE', false, false); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran === 54 || this.tran === 55) {      //mtm
      this.mostrartrans = false;
      this.mostrardenomina = true;
    }
    this.consultarCatalogos();
    var today = new Date();
    this.horainicio = today.getHours() + ":" + today.getMinutes();
    this.obtenerTransaccionActual();
  }

  ngAfterViewInit() {
    this.consultarDocumentosS3(this.fechaactual);
  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    // this.registro.optlock = 0;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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

  public crearDtoConsulta(): Consulta {

    this.mfiltrosesp = {
      "te.pk.cpersona =": "tec.pk.cpersona ",
      "tec.ccargo = ": " t.pk.ccargo",
      "tpd.pk.cpersona = ": " te.pk.cpersona",
      "te.csucursal = ": this.appService.dtoServicios.mradicacion.csucursal,
      "te.cagencia = ": this.appService.dtoServicios.mradicacion.cagencia,
      "t.pk.ccargo = ": 1,
      "t.pk.carea = ": 36
    }

    const consulta = super.crearConsulta(" TperPersonaDetalle tpd, TthuEmpleado te, TthuEmpleadoCargo tec , TgenCargo ", 'Y', '', null, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle ', 'nombre', 'nombreoperativo', 'i.pk.cpersona = tpd.pk.cpersona ');
    consulta.setCantidad(15);
    ;
    return consulta;
  }


  // Inicia CONSULTA *********************
  consultar() {

    this.rqConsulta.mdatos.CODIGOCONSULTA = 'MOVIMIENTOS_CUADRE';
    this.rqConsulta.mdatos.codmoneda = this.mfiltros.cmoneda;
    if (this.tran === 54 || this.tran === 55)      //mtm
      this.rqConsulta.mdatos.cargaCheques = true;
    this.rqConsulta.mdatos.codusuario = this.appService.dtoServicios.mradicacion.cusuario;
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.clasificarIngresosEgresos(resp);
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.listaCheques = resp.LISTACHEQUES;
    }
    if (resp.cod === 'OK' && !this.estaVacio(resp.SALDOCAJA)) {
      let saldo = Number(resp.SALDOCAJA);
      if (saldo === 0) {
        this.reemitirDocumento = false;
      }
    }
    this.reemitirDoc();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.registro.mdatos)) {
      this.registro.mdatos = {};
    }
    if (this.tran === 54 || this.tran === 55) {    //mtm
      return; // No grabar arqueo de caja
    }
    if ((this.tran == 53) && (!this.reporteimpreso)) {
      this.mostrarMensajeError('IMPRIMA EL REPORTE DE CUADRE DE CAJA Y LUEGO GRABE LA TRANSACCIÓN');
      return;
    }
    this.esCargaDeArchivo = false;
    this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
    var today = new Date();
    this.horafin = today.getHours() + ":" + today.getMinutes();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
    this.rqMantenimiento.faltante = this.totFaltante;
    this.rqMantenimiento.sobrante = this.totSobrante;
    this.rqMantenimiento.hinicio = this.horainicio;
    this.rqMantenimiento.hfin = this.horafin;
    this.mantenimientoDocumentos = true;
    super.grabar({ multiplecommit: false });
  }

  public ejecutarArqueo() {
    if (this.estaVacio(this.usuarioArqueo) || this.estaVacio(this.passWordArqueo)) {
      this.mostrarMensajeError('USUARIO Y/O PASSWORD DEL USUARIO AUTORIZADOR REQUERIDO');
      return;
    }
    var today = new Date();
    this.horafin = today.getHours() + ":" + today.getMinutes();
    this.rqMantenimiento.u = this.usuarioArqueo;
    this.rqMantenimiento.p = CimaUtil.hashSHA256(this.passWordArqueo);
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
    this.rqMantenimiento.monto = this.totalDenomina;
    this.rqMantenimiento.usuariocajero = this.appService.dtoServicios.mradicacion.cusuario;
    this.rqMantenimiento.faltante = this.totFaltante;
    this.rqMantenimiento.sobrante = this.totSobrante;
    this.rqMantenimiento.hinicio = this.horainicio;
    this.rqMantenimiento.hfin = this.horafin;
    this.rqMantenimiento.observacion = this.comentario;
    this.rqMantenimiento.ldenominacion = JSON.stringify(this.obtenerLista());
    super.grabar({ multiplecommit: false });
  }

  private guardarComentario() {
    const metadataMantenimiento: any = new Object();
    if (this.estaVacio(this.usuarioArqueo) || this.estaVacio(this.passWordArqueo)) {
      this.mostrarMensajeError('USUARIO Y/O PASSWORD DEL USUARIO AUTORIZADOR REQUERIDO');
      return;
    }
    metadataMantenimiento.u = this.usuarioArqueo;
    metadataMantenimiento.p = CimaUtil.hashSHA256(this.passWordArqueo);
    metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
    metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
    metadataMantenimiento['cmodulo'] = this.mod;
    if (this.tran === 55) {
      metadataMantenimiento['ctransaccion'] = 55;
    } else {
      metadataMantenimiento['ctransaccion'] = 54;
    }
    metadataMantenimiento.observacion = this.comentario;
    metadataMantenimiento.esObservacion = true;
    metadataMantenimiento.fArqueo = this.pkCajaArqueo['farqueo'];
    metadataMantenimiento.pCusuariocajero = this.pkCajaArqueo['cusuariocajero'];
    metadataMantenimiento.pSecuencia = this.pkCajaArqueo['secuencia'];
    this.limpiarMensajes();
    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.

        if (resp.cod != 'OK') {
          return;
        } else {
          this.mostrarMensajeSuccess("COMENTARIO REGISTRADO CORRECTAMENTE");
          this.mostrarbotoncomentario = false;
          this.mostrarjasperarqueo = true;
        }
      },
      error => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.grabo = false;
      }
    );
  }

  public obtenerLista() {
    let listadenominaciones = [];
    this.ldenominaciones.forEach(item => {
      if (item.total != null && item.total != undefined && item.total > 0) {
        listadenominaciones.push(item);
      }
    });
    return listadenominaciones;
  }

  public postCommit(resp: any) {
    this.encerar();
    super.postCommitEntityBean(resp);
    if ((this.tran === 54 || this.tran === 55) && resp.cod === 'OK') {           //mtm
      this.mostrardenomina = false;
      this.mostrartrans = true;
      this.pkCajaArqueo = resp.pkCajaArqueo;
      this.mostrarbotoncomentario = true;
    }

    if (resp.cod === 'OK') {
      this.mostrarjasper = true;
    }

    if (resp.cod === 'OK' && this.tran == 53 && this.mantenimientoDocumentos) {
      this.mostrarPdf = false;
    }
  }

  consultarCatalogos(): any {
    let consultacargo = this.crearDtoConsulta();
    this.encerarConsultaCatalogos();
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
    this.addConsultaCatalogos("CARGO", consultacargo, [], this.cargoslista, null, this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public cargoslista(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {


    if (pListaResp.length > 0) {
      let cargoServicio = pListaResp[0];
      this.cargo = cargoServicio.nombre;
      this.nombreope = cargoServicio.mdatos.nombreoperativo;
    }
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    const cmoneda = pLista[0].value;
    componentehijo.mfiltros.cmoneda = cmoneda;
    componentehijo.consultar();
    componentehijo.consultarDenominaciones(cmoneda);
  }


  clasificarIngresosEgresos(resp: any) {
    this.lmovingresos = [];
    this.lmovegresos = [];
    this.totIngreso = 0.0;
    this.totEgreso = 0.0;
    this.totCaja = 0.0;
    this.totSobrante = 0.0;
    this.totFaltante = 0.0;


    if (resp.cod === 'OK') {
      this.mostrarjasper = true;
    }

    const lmovimientos = resp.MOVIMIENTOS_CUADRE;
    const saldocaja = resp.SALDOCAJA;

    this.tCajCierre = resp.TCAJCIERRE;
    if (this.tCajCierre != null) {
      // this.totDecla = this.tCajCierre.total;
    }

    for (const item of lmovimientos) {
      if (item.debito === 'D') {
        this.lmovingresos.push(item);
        this.totIngreso += item.monto;
      } else {
        this.lmovegresos.push(item);
        this.totEgreso += item.monto;
      }
    }
    this.totCaja = this.totIngreso - this.totEgreso;
    // si los ingresos son mayores a los egresos es un faltante
    if (saldocaja > 0) {
      this.totFaltante = Math.abs(saldocaja);
    } else {
      this.totSobrante = Math.abs(saldocaja);;
    }
    this.totCaja = saldocaja;

    this.totIngreso = parseFloat(this.totIngreso.toFixed(2));
    this.totEgreso = parseFloat(this.totEgreso.toFixed(2));
    this.totCaja = parseFloat(this.totCaja.toFixed(2));
    this.totSobrante = parseFloat(this.totSobrante.toFixed(2));
    this.totFaltante = parseFloat(this.totFaltante.toFixed(2));
  }

  public consultarDenominaciones(cmoneda: any) {
    if (this.tran !== 54 && this.tran !== 55) {           //mtm
      return; // Solo consultar para arqueo de caja
    }
    this.ldenominaciones = [];
    const rqConsulta: any = new Object();
    rqConsulta.cmoneda = cmoneda;
    rqConsulta.CODIGOCONSULTA = 'DENOMINA-DECLARACION-EFECTIVO';
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.ldenominaciones = resp.LCIERREDENOMINACION;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public subTotal(reg: any) {
    let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
    tmpTotal = parseFloat(tmpTotal.toFixed(2));
    reg.total = tmpTotal;
    this.total();
  }

  total() {
    this.totalDenomina = 0.0;
    for (const registro of this.ldenominaciones) {
      this.totalDenomina += registro.total;
    }
    this.totalDenomina = parseFloat(this.totalDenomina.toFixed(2));
    const aux = this.totCaja - this.totalDenomina;
    this.totSobrante = 0.0;
    this.totFaltante = 0.0;
    if ((aux) < 0) {
      this.totSobrante = Math.abs(aux);
    } else {
      this.totFaltante = Math.abs(aux);
    }

    this.totSobrante = parseFloat(this.totSobrante.toFixed(2));
    this.totFaltante = parseFloat(this.totFaltante.toFixed(2));
  }

  public descargarReporte(): void {
    this.setearFechaFin();
    this.jasper.nombreReporteJasper = '4/transacciones_generales.jasper';
    this.jasper.nombreArchivo = 'Transacciones Generales';
    if (this.tran == 53) {
      this.jasper.nombreArchivo = 'CIERRE DE CAJA USUARIO';
    }

    // Agregar parametros
    this.jasper.parametros.fcorte = this.appService.dtoServicios.mradicacion['fcontable'];
    this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'];
    this.jasper.parametros.cpersona = this.appService.dtoServicios.mradicacion.cusuario;
    this.jasper.generaReporteCoreObservable().subscribe({
      next: (data) => {
        if (this.consumirS3 && this.jasper.formatoexportar === "pdf") {
          this.subirDocumentoS3();
        }
      },
      error: (error) => {
      },
      complete: () => {
      }
    });
    this.reporteimpreso = true;
  }

  private setearFechaFin(): void {
    if (this.tran === 53) {
      this.jasper.parametros.firmar = this.firmar;
    }
  }
  /*
    public arqueoCaja(): void {
      this.jasper.nombreReporteJasper = '4/arqueo_caja.jasper';
      this.jasper.nombreArchivo = 'ARQUEO CAJA';
      console.log(this.ldenominaciones);
      let listaBilletes = [];
      let listaMonedas = [];
       this.ldenominaciones.forEach(denomi => {
        let efectivo = {
          valordenominacion: denomi.valordenominacion
          , total: denomi.total
          , cantidad: denomi.cantidad
        };
        if (denomi.mdatos.n_tipodenominacion == "MONEDAS") {//monedas
          listaMonedas.push(efectivo)
        }
        if (denomi.mdatos.n_tipodenominacion == "BILLETES") {//billetes
          listaBilletes.push(efectivo)
        }
      });
      // Agregar parametros
      const itemefectivo = {};
      itemefectivo['listaBilletes'] = { 'ldsourcedetail': listaBilletes };
      itemefectivo['listaMonedas'] = { 'ldsourcedetail': listaMonedas };
      itemefectivo['listaCheques'] = { 'ldsourcedetail': this.listaCheques };
      const itemdatasource = {};
      itemdatasource['efectivo'] = itemefectivo;
      const ldatasource = [];
      ldatasource.push(itemdatasource);
  
      // Agregar parametros
      this.jasper.parametros.ldsourcedetail = ldatasource;
      this.jasper.parametros.fcorte = this.appService.dtoServicios.mradicacion['fcontable'];
      this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'];
      this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
      this.jasper.parametros.nombrerol = this.appService.nrol;
      this.jasper.parametros.saldocaja = this.totCaja+'|number';
      this.jasper.parametros.cagenciaoperacion = this.appService.dtoServicios.mradicacion.cagencia;
      this.jasper.parametros.csucursaloperacion = this.appService.dtoServicios.mradicacion.csucursal;
      this.jasper.parametros.nombrecargo = this.cargo;
      this.jasper.parametros.nombrepersona = this.nombreope;
  
      var today = new Date();
      this.jasper.parametros.hinicio = this.horainicio;
      this.jasper.parametros.hfin = today.getHours() + ":" + today.getMinutes();
  
      this.jasper.generaReporteCore();
      //this.reporteimpreso = true;
    }*/
  public arqueoCaja(): void {
    this.jasper.nombreReporteJasper = '4/arqueo_caja.jasper';
    //EVITAR CAMBIAR EL NOMBRE YA QUE ESTA PERMITE CREAR LA ESTRUCTURA DEL DIRECTORIO EN EL REPOSITORIO
    this.jasper.nombreArchivo = 'ARQUEO CAJA';

    this.jasper.parametros.fcorte = this.appService.dtoServicios.mradicacion['fcontable'];
    this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'];
    this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
    this.jasper.parametros.nombrerol = this.appService.nrol;
    this.jasper.parametros.hfin = this.horafin;
    this.jasper.generaReporteCore();
  }

  private obtenerTransaccionActual(): void {
    if (this.tran === 53) {
      this.consumirS3 = true;
      this.firmar = true;
    }
  }

  private consultarDocumentosS3(fechaFin: Date): void {
    if (!this.consumirS3) {
      return;
    }
    if (this.estaVacio(this.registro.mdatos)) {
      this.registro.mdatos = {};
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
    const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaBuscar;
    this.componentedocs.valoridrelacionado = idRelacion;
  }

  private verificarExistenciaS3(): void {
    if (!this.estaVacio(this.componentedocs.registro.idrelacionado)) {//subido al S3
      this.esDocumentoS3 = true;
      this.componentedocs.esRequerido = false;
      this.reporteimpreso = true;
    } else { //no esta subido al S3
      this.esDocumentoS3 = false;
      this.reporteimpreso = false;
    }
  }

  private subirDocumentoS3(): void {
    // this.registro.mdatos = {};
    // this.entityBean = 'ABSTRACT';
    if (this.estaVacio(this.registro.mdatos)) {
      this.registro.mdatos = {};
    }
    const fechaSeleccionadaInteger = this.fechaToInteger(this.fechaactual);
    const idRelacion = this.appService.dtoServicios.mradicacion.cusuario + "-" + this.appService.dtoServicios.mradicacion.csucursal + "-" + fechaSeleccionadaInteger;
    this.componentedocs.valoridrelacionado = idRelacion;
    this.rqMantenimiento.mdatos.bytesPdf = this.jasper.bytesPdf;
    this.esCargaDeArchivo = true;
    this.rqMantenimiento.esCargaDeArchivo = this.esCargaDeArchivo;
    this.rqMantenimiento.esReemision = true;
    this.rqMantenimiento.fechaSeleccionadaInteger = fechaSeleccionadaInteger;
    this.mantenimientoDocumentos = false;
    super.grabar();
  }

  public encerar(): void {
    this.lmantenimiento = [];
    if (this.consumirS3 && this.esCargaDeArchivo) {
      this.grabo = false;
      this.consultarDocumentosS3(this.fechaactual);
      // this.entityBean = 'CUADRECAJA'
    }
  }

  public reemitirDoc() {
    if (this.esDocumentoS3) {
      if (this.reemitirDocumento) {
        this.mostrarPdf = true;
        this.reporteimpreso = false;
      } else {
        this.mostrarPdf = false;
        this.reporteimpreso = true;
      }
    } else {
      this.reporteimpreso = true;
      this.mostrarPdf = true;
    }
  }
}
