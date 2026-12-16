import { Component, OnInit, AfterViewInit, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';

@Component({
  selector: 'app-infoacademica',
  templateUrl: '_infoacademica.html',
  standalone: true,
  imports: [SharedModule, AccordionModule],
})
export class InfoAcademicaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lestadoAcademico: SelectItem[] = [{ label: '...', value: null }];

  public todosSeleccionados: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuFormacionAcadEmp', 'INFOACADEMICO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    if (this.tran == 1021) {
      this.todosSeleccionados = true;
    }

  }

  ngAfterViewInit() {
  }


  NuevoRegistro(tipo: any) {
    this.crearNuevo();
    this.registro.tiponivelestudioccatalogo = 613;
    this.registro.tiponivelestudiocdetalle = tipo;
    if (tipo == 'SUP') {
      this.registro.estadoccatalogo = 614;
      this.registro.mdatos.mestadocdetalle = "";
    }
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.registro.finstruccion = this.fechaToInteger(this.registro.mdatos.finstruccion);
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    // Extraer año, mes y día de la cadena
    if (registro.tiponivelestudiocdetalle == 'INF') {
      let fechaRegistro: string = registro.finstruccion.toString();
      const año = parseInt(fechaRegistro.substring(0, 4), 10);
      const mes = parseInt(fechaRegistro.substring(4, 6), 10) - 1;
      const dia = parseInt(fechaRegistro.substring(6, 8), 10);

      const fecha = new Date(año, mes, dia);
      registro.mdatos.finstruccion = fecha;
    }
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
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'mestadocdetalle', 'i.pk.ccatalogo = t.estadoccatalogo and i.pk.cdetalle = t.estadocdetalle');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  public actualizarRegistro(event: any) {
    this.registro.mdatos.mestadocdetalle = this.lestadoAcademico.find(src => src.value == event.value).label;
  }


  public obtenerLista(tipo: any): any {
    const ldatos = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (item !== undefined && item.tiponivelestudiocdetalle == tipo) {
          ldatos.push(item);
        }
      }
    }
    return ldatos;
  }

}
