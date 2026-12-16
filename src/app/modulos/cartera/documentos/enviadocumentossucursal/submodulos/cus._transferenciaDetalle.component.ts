import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-trasferencia-detalle',
  templateUrl: 'cus._transferenciaDetalle.html',
  standalone: true,
  imports: [SharedModule]
})
export class CusTransferenciaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Input() nusuario: string = '';

  public ltipodocumentos: SelectItem[] = [{ label: '...', value: null }];

  public totalmonto = 0.00;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  crearDetallePorOperacion(reg: any) {
    if (reg.mdatos.enviasucursal == true) {
      super.crearNuevo();
      this.registro.pk.coperacion = reg.pk.coperacion;
      this.registro.mdatos = reg.mdatos;
      this.registro.cpersona = reg.cpersona;
      this.registro.cmodulo = this.mod; // La transferencia de archivo se hara desde cada modulo
      this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      if (reg.mdatos.hasOwnProperty('observacionrechazo') && reg.mdatos.observacionrechazo.toString().length > 0) {
        this.registro.observacionrechazo = reg.mdatos.observacionrechazo.toString().trim();
      }
      this.lregistros.push(this.registro);
    } else {
      const [objeto] = this.lregistros.filter(o => { return o.pk.coperacion == reg.pk.coperacion });
      if (this.estaVacio(objeto)) {
        return;
      }
      this.registroSeleccionado = objeto;
      super.eliminar();
    }
    this.sumarMontos(this.lregistros);
  }

  crearDetallePorDocumento(reg: any) {
    if (reg.mdatos.enviasucursal == true) {
      super.crearNuevo();
      this.registro.pk.coperacion = reg.pk.cdocumento;
      this.registro.mdatos = reg.mdatos;
      this.registro.cpersona = reg.cpersona;
      this.registro.cmodulo = this.mod; // La transferencia de archivo se hara desde cada modulo
      this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.registro.mdatos.freceptafunc = reg.freceptafunc;
      if (reg.mdatos.hasOwnProperty('observacionrechazo') && reg.mdatos.observacionrechazo.toString().length > 0) {
        this.registro.observacionrechazo = reg.mdatos.observacionrechazo.toString().trim();
      }
      this.lregistros.push(this.registro);
    } else {
      const [objeto] = this.lregistros.filter(o => { return o.pk.coperacion == reg.pk.cdocumento });
      if (this.estaVacio(objeto)) {
        return;
      }
      this.registroSeleccionado = objeto;
      super.eliminar();
    }
    this.sumarMontos(this.lregistros);

  }

  sumarMontos(lregistros) {
    this.totalmonto = 0.00;
    for (let reg of lregistros) {
      if (reg.mdatos.enviasucursal) {
        this.totalmonto += reg.mdatos.monto;
      }
    }
  }

}