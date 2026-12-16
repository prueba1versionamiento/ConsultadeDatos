import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperInventarioComponent } from '@cima/modulos/inventarios/lov/oper/componentes/lov.operInventario.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-movimientos-contables',
  templateUrl: 'movimientosContablesInventario.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovOperInventarioComponent]
})
export class MovimientosContablesInventarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperInventarioComponent, { static: true })
  lovOperacionInventario: LovOperInventarioComponent

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public lmovimientos: any = [];
  public mostrarDialogoMovContable = false;

  public sumadebitos = 0;
  public sumacreditos = 0;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public todossucursales: boolean = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TinvOperacionTransaccion', 'MOVIMIENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltros.pk_coperacion)) {
      super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.fcontable)) {
      super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
      return;
    }

    delete this.mfiltrosesp.pk_mensaje;
    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.mfiltrosesp.pk_mensaje = `in(select i.pk.mensaje from TinvMovimiento i where i.pk.mensaje = t.pk.mensaje and i.coperacion = t.pk.coperacion and i.csucursal = ${this.mcampos.csucursal} )`
    }

    this.mfiltros.fcontable = this.fechaToInteger(this.mcampos.fcontable);
    this.rqConsulta.mdatos.fechacontable = this.mfiltros.fcontable;
    this.rqConsulta.CODIGOCONSULTA = 'REVERSOINVENTARIO';

    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    super.consultar();
  }

  consultaMovimientos(registro: any) {
    this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
    this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTABLESINVENTARIO';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTABLESINVENTARIO') {
      this.lmovimientos = resp.MOVIMIENTOS;
      this.mostrarDialogoMovContable = true;

      this.sumadebitos = 0;
      this.sumacreditos = 0;
      for (const i in this.lmovimientos) {
        if (this.lmovimientos.hasOwnProperty(i)) {
          const item = this.lmovimientos[i];
          if (!this.estaVacio(item.debito)) {
            this.sumadebitos += item.debito;
          } else if (!this.estaVacio(item.credito)) {
            this.sumacreditos += item.credito;
          }

        }
      }
    } else {
      super.postQueryEntityBean(resp);
    }
  }

  cerrarDialogoMovContable() {
    this.mostrarDialogoMovContable = false;
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionInventarioSelec(reg: any): void {
    this.mfiltros.pk_coperacion = Number(reg.registro.coperacion);
  }

  /**
   * La consulta se ejecuta en lov de operaciones de inventario y devuelve en este metodo
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mfiltros.pk_coperacion = Number(resp.OPERACION[0].coperacion);
  }


  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(6);
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

    this.ejecutarConsultaCatalogos();
  }

  public seleccionaSucursal() {
    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.todossucursales = false;
    }

  }

  public todosSucursal() {
    if (this.todossucursales) {
      this.mcampos.csucursal = null;
    }
  }

}