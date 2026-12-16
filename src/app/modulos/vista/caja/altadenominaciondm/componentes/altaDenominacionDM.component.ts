import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';

import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-movimientos-consolidados-cajero',
  templateUrl: 'altaDenominacionDM.html',
  standalone: true,
  imports: [SharedModule, AltaDenominacionComponent, JasperModule]
})
export class AltaDenominacionDMComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AltaDenominacionComponent, { static: false })
  private billetes: AltaDenominacionComponent;

  @ViewChild('altadenominacion', { static: false })
  public altadenominacion: JasperComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];
  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
  public minDateValue = null;
  public maxDateValue = null;
  totalN: number;
  totalOriginal: number;
  public controaltadenominacion = false;
  public isFrmAltaDenominacion = false;
  public esaltadenominacion: boolean;
  public numCuenta: String;
  public codigosistemaexterno: String;
  public codigocanal: String;
  public tipoidentificacionmismoduenio: any;
  public identificacionmismoduenio: any;
  public nombremismoduenio: any;

  public controlReporte = false;
  documento: any;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'MovimientosConsolCajero', 'MOVIMIENTOS_CAJERO', false, false); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.mfiltros.ftrabajo = this.fechaactual;
    this.mfiltros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.minDateValue = this.integerToDate(Number(String(this.appService.dtoServicios.mradicacion.fcontable).substring(0, 6) + "01"));
    this.maxDateValue = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    this.selectTipoIdentificacion();
  }

  ngAfterViewInit() {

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

  // Inicia CONSULTA *********************
  consultar() {
    this.controlReporte = false;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'MOVIMIENTOS_CAJERO';
    this.rqConsulta.mdatos.codusuario = this.mfiltros.cusuario;
    this.rqConsulta.mdatos.codmoneda = this.mfiltros.cmoneda;
    this.rqConsulta.mdatos.fectrabajo = super.fechaToInteger(this.mfiltros.ftrabajo);
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.total();
    this.totalOriginal = this.totalN;
    //Filtra solo TRX 5-1 realizadas por DM
    this.lregistros = this.lregistros.filter(f => f.cmodulo === 5 && f.ctransaccion === 1 && f.monto >= 50 && f.csistemaexterno === 'DM');
    if (this.estaVacio(this.lregistros)) {
      this.controaltadenominacion = false;
    }
    this.mcampos.mismodepositante = false;
    this.rqMantenimiento.identipersonatran = '';
    this.rqMantenimiento.nombrepersonatran = '';
    this.rqMantenimiento.tipoidentipersonatran = '';
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    let monto: number = 0;
    this.billetes.lregistros.forEach(reg => {
      this.billetes.lbilletes.forEach(bil => {
        if (reg.cdenominacion == bil.value) {
          monto += Number(bil.label);
        }
      });
    });
    if (monto > this.billetes.regcajmovimiento.monto) {
      this.mostrarMensajeError("El monto total ($ " + monto + ") no puede ser mayor que el monto del movimiento ($ " + this.billetes.regcajmovimiento.monto + ") con documento: " + this.billetes.regcajmovimiento.documento);
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.tipoidentipersonatran) || this.estaVacio(this.rqMantenimiento.identipersonatran) || this.estaVacio(this.rqMantenimiento.nombrepersonatran)) {
      this.mostrarMensajeError("INGRESE LOS DATOS DEL DEPOSITANTE");
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.origendenominacion) || this.estaVacio(this.rqMantenimiento.destinodenominacion)) {
      this.mostrarMensajeError("LLENE EL FORMULARIO DE BILLETES DE ALTA DENOMINACIÓN");
      return;
    }
    if (this.controlBilletesAltaDenominacion(this.controaltadenominacion)) {
      return;
    }
    this.rqMantenimiento.esaltadenominacion = this.esaltadenominacion;
    this.rqMantenimiento.codigocanal = this.codigocanal;
    this.rqMantenimiento.codigosistemaexterno = this.codigosistemaexterno;
    const mantenimiento = this.billetes.getMantenimiento(1);
    mantenimiento.ins.forEach(item => {
      if (!this.mcampos.mismodepositante) {
        item.cpersonatran = null;
      }
    });
    if (this.mcampos.mismodepositante) {
      this.rqMantenimiento.identipersonatran = null;
      this.rqMantenimiento.nombrepersonatran = null;
      this.rqMantenimiento.tipoidentipersonatran = null;
    }
    super.addMantenimientoPorAlias(this.billetes.alias, mantenimiento);
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {

    if (resp.cod === 'OK') {
      this.controlReporte = true;
      setTimeout(() => {
        this.cargarParametroReporte();
        this.limpiarFormulario();
      }, 100);
    }
    if (!this.estaVacio(this.rqMantenimiento.origen) && !this.estaVacio(this.rqMantenimiento.destino)) {
      this.rqMantenimiento.origendenominacion = this.rqMantenimiento.origen;
      this.rqMantenimiento.destinodenominacion = this.rqMantenimiento.destino;
    }
  }

  cargarParametroReporte() {
    this.altadenominacion.nombreReporteJasper = '4/formulario_billetes_altadenominacion.jasper';
    this.altadenominacion.nombreArchivo = 'FORMULARIO_BILLETES_ALTA_DENOMINACION';

    // Agregar parametros
    this.altadenominacion.parametros.coperacion = this.numCuenta;
    this.altadenominacion.parametros.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal.toString(); // Nombre de la sucursal
    this.altadenominacion.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
    this.altadenominacion.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.altadenominacion.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

    if (this.billetes.lregistros != null && this.billetes) {
      this.altadenominacion.parametros.efectivo = this.obtenerMontoAltaDenominacion(this.billetes.lregistros);
    }

    this.altadenominacion.parametros.origenFondos = this.rqMantenimiento.origendenominacion;
    this.altadenominacion.parametros.destinoFondos = this.rqMantenimiento.destinodenominacion;
    this.altadenominacion.parametros.ldenominaciones = this.obtenerDenominacion(this.billetes.lregistros);
    this.altadenominacion.parametros.identipersonatran = '';
    this.altadenominacion.parametros.nombrepersonatran = '';
    if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
      this.altadenominacion.parametros.identipersonatran = this.rqMantenimiento.identipersonatran;
      this.altadenominacion.parametros.nombrepersonatran = this.rqMantenimiento.nombrepersonatran;
    }
  }

  descargarReporteAltaDenominacion() {
    this.altadenominacion.generaReporteCore();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.cmoneda = pLista[0].value;
    // componentehijo.consultar();
  }

  subTotal(reg: any) {
    let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
    tmpTotal = parseFloat(tmpTotal.toFixed(2));
    reg.total = tmpTotal;
    this.total();
  }

  total() {
    this.totalN = 0;
    for (const registro of this.lregistros) {
      this.totalN += registro.total;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }

  mostrarDetalleBilletes(reg: any): void {
    this.rqMantenimiento.destinodenominacion = '';
    this.rqMantenimiento.origendenominacion = '';
    this.rqMantenimiento.identipersonatran = '';
    this.rqMantenimiento.nombrepersonatran = '';
    this.rqMantenimiento.tipoidentipersonatran = '';
    this.numCuenta = reg.coperacion;
    this.esaltadenominacion = reg.esaltadenominacion;
    this.codigocanal = reg.ccanal;
    this.codigosistemaexterno = reg.csistemaexterno;
    this.documento = reg.documento;
    this.controaltadenominacion = true;
    this.mcampos.tipoidentificacion = reg.tipoidentificacionmismoduenio;
    this.billetes.mostrarDialogoConReg(reg);
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  fijarValorBilletes(data: any) {
    console.log("fijarValorBilletes");
  }

  public controlBilletesAltaDenominacion(control: boolean): boolean {
    let controlRetur: boolean = false;
    if (control) {
      this.rqMantenimiento.isFrmAltaDenominacion = this.isFrmAltaDenominacion;
    }
    return controlRetur;
  }

  obtenerMontoAltaDenominacion(lbilletesAltDenominacion: any) {
    if (lbilletesAltDenominacion == null) {
      return 0;
    }
    if (!Array.isArray(lbilletesAltDenominacion)) {
      return 0;
    }
    //cdenominacion: valor de la denominacion
    const equivalencias = { 13: 100, 12: 50 };

    const sumaTotal = lbilletesAltDenominacion.filter(item => item && typeof item === "object" && "cdenominacion" in item)
      .map(item => {
        const cdenominacion = item.cdenominacion;
        return equivalencias[cdenominacion] || 0; // Si no hay equivalencia se suma 0
      })
      .reduce((suma, valor) => suma + valor, 0);

    return sumaTotal.toString();
  }

  obtenerDenominacion(lDenominacion: any): any {
    if (lDenominacion == null) {
      return [];
    }
    if (!Array.isArray(lDenominacion)) {
      return [];
    }

    const DENOMINACIONES_PERMITIDAS = [12, 13];

    return lDenominacion.filter(dato => {
      // Verificamos que el item tenga la propiedad cdenominacion
      if (typeof dato?.cdenominacion !== 'number') {
        return false;
      }

      // Comprobamos si está en las denominaciones permitidas
      return DENOMINACIONES_PERMITIDAS.includes(dato.cdenominacion);
    });
  }

  limpiarFormulario() {
    this.lregistros = [];
    this.billetes.lregistros = [];
    this.controaltadenominacion = false;
    this.rqMantenimiento.isFrmAltaDenominacion = false;
    this.isFrmAltaDenominacion = false;
    this.esaltadenominacion = false;
    this.mcampos.mismodepositante = false;
    this.rqMantenimiento.destinodenominacion = '';
    this.rqMantenimiento.origendenominacion = '';
    this.rqMantenimiento.identipersonatran = '';
    this.rqMantenimiento.nombrepersonatran = '';
    this.rqMantenimiento.tipoidentipersonatran = '';
  }

  selectTipoIdentificacion() {
    this.ltipoidentificacion = [];
    this.ltipoidentificacion.push({ label: '...', value: null });
    this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
    this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
  }

  controlEspacio(event: KeyboardEvent) {
    if (event.key === ' ') {
      event.preventDefault();
    }
  }

  verificarEspaciosNombre(value: string): void {
    const trimmedValue = value.trim();
    this.rqMantenimiento.nombrepersonatran = trimmedValue;
  }

  public verificaDatos() {
    if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
      this.lregistros.forEach(item => {
        if (item.documento == this.documento) {
          this.rqMantenimiento.tipoidentipersonatran = item.tipoidentificacionmismoduenio;
          this.rqMantenimiento.identipersonatran = item.identificacionmismoduenio;
          this.rqMantenimiento.nombrepersonatran = item.nombremismoduenio;
        }
      });
    } else {
      this.rqMantenimiento.tipoidentipersonatran = '';
      this.rqMantenimiento.identipersonatran = '';
      this.rqMantenimiento.nombrepersonatran = '';
    }
    return true;
  }
}
