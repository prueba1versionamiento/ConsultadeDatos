import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-declaracion-efectivo',
  templateUrl: 'declaracionEfectivo.html',
  standalone: true,
  imports: [SharedModule],
})
export class DeclaracionEfectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  public ldenominaciones = [];

  totalN: number;

  totalOriginal: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajCierreDenominacion', 'LCIERREDENOMINACION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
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
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'DENOMINA-DECLARACION-EFECTIVO';
    this.rqConsulta.mdatos.cmoneda = this.mfiltros.cmoneda;
    // this.rqConsulta.mdatos.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    super.consultar();
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK' || resp[this.alias] === undefined) {
      return;
    }
    this.ldenominaciones = this.lregistros;
    this.lregistros = [];
    for (const reg of this.ldenominaciones) {
      if (this.estaVacio(reg.cantidad) || reg.cantidad <= 0) {
        continue;
      }
      if (reg.actualizar) {
        this.lregistros.push(reg);
      }
    }

    this.total();
    this.totalOriginal = this.totalN;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.totalOriginal === this.totalN) {
      super.mostrarMensajeError('INGRESE LA DECLARACIÓN DEL EFECTIVO');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;

    this.crearDeclaracion();

    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  private crearDeclaracion() {
    for (const reg of this.lregistros) {
      if (this.registro.esnuevo) {
        this.selectRegistro(reg);
        this.eliminar();
      }
    }
    for (const reg of this.ldenominaciones) {
      if (this.estaVacio(reg.cantidad) || reg.cantidad <= 0) {
        continue;
      }
      if (!reg.actualizar) {
        this.crearNuevo();
      } else {
        const index = this.lregistros.findIndex(n => n.idreg === reg.idreg);
        if (index >= 0) {
          this.selectRegistro(this.lregistros[index]);
        }
      }

      this.registro.cantidad = reg.cantidad;
      this.registro.total = reg.total;
      this.registro.valordenominacion = reg.valordenominacion;
      this.registro.pk.cagencia = reg.pk.cagencia;
      this.registro.pk.cdenominacion = reg.pk.cdenominacion;
      this.registro.pk.cmoneda = reg.pk.cmoneda;
      this.registro.pk.csucursal = reg.pk.csucursal;
      this.registro.pk.cusuario = reg.pk.cusuario;
      this.registro.pk.ftrabajo = reg.pk.ftrabajo;

      this.actualizar();
    }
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
    componentehijo.consultar();
  }

  subTotal(reg: any) {
    let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
    tmpTotal = parseFloat(tmpTotal.toFixed(2));
    reg.total = tmpTotal;
    this.total();
  }

  total() {
    this.totalN = 0;
    for (const registro of this.ldenominaciones) {
      this.totalN += registro.total;
    }
    this.totalN = parseFloat(this.totalN.toFixed(2));
  }

}
