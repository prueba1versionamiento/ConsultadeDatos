import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-pasivos',
  templateUrl: '_pasivos.html',
  standalone: true,
  imports: [SharedModule]
})
export class PasivosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipoPasivos: SelectItem[] = [{ label: '...', value: null }];
  public totalpasivos: number;

  @Input()
  tipoPasivo: string;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuPasivosEmpleado', 'PASIVOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.tipopasivoccatalogo = 612;
    this.registro.tiporegistroccatalogo = 616;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.mdatos.mtipopasivocdetalle = "";
    if (this.tipoPasivo != 'PAS') {
      this.registro.tiporegistrocdetalle = 'OTR';
    } else {
      this.registro.tiporegistrocdetalle = 'PAS';
    }
  }

  actualizar() {
    this.registro.ftransaccion = this.fechaToInteger(this.registro.mdatos.ftransaccion);
    super.actualizar();
    this.obtenerCalculoLiquidoActualizarCampos();
  }

  eliminar() {
    super.eliminar();
    this.obtenerCalculoLiquidoActualizarCampos();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'mtipopasivocdetalle', 'i.pk.ccatalogo = t.tipopasivoccatalogo and i.pk.cdetalle = t.tipopasivocdetalle');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    if (this.tipoPasivo != 'PAS') {
      this.mfiltros.tiporegistrocdetalle = 'OTR';
    } else {
      this.mfiltros.tiporegistrocdetalle = 'PAS';
    }
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.obtenerCalculoLiquidoActualizarCampos();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public actualizarRegistro(event: any, reg: any) {
    this.registro.mdatos.mtipopasivocdetalle = this.ltipoPasivos.find(src => src.value == event.value).label;
  }


  public obtenerCalculoLiquidoActualizarCampos() {
    let suma = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        if (item !== undefined && !this.estaVacio(item.ftransaccion)) {
          item.mdatos.ftransaccion = this.integerToDate(item.ftransaccion);
        }

        if (item !== undefined && !isNaN(item.saldo)) {
          suma += parseFloat(item.saldo);
        }
      }
    }

    this.totalpasivos = suma;
  }



}
